// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

interface ICash {
    function transfer(address to, uint256 amount) external returns (bool);
    function transferFrom(address from, address to, uint256 amount) external returns (bool);
    function balanceOf(address who) external view returns (uint256);
}

/// @title TokenizedFund
/// @notice PROTOTYPE FOR A TEST NETWORK. Not audited, not for real money, and not
/// legal advice. It mirrors the Python reference model in ../mmf_model.py: one unit
/// is worth NGN 1, income accrues daily, there are three safeguards (a penalty that
/// follows every way out, a pause that stops trading, a market maker whose cash is
/// shared among each day's sellers), and the legal record stays with the registrar.
///
/// Differences from a normal ERC-20, on purpose:
///  - units can only be held by verified addresses (a stand-in for an ERC-3643
///    identity registry);
///  - there is no approve or transferFrom, so no other contract can move units;
///  - units are tracked in lots, oldest first, so each lot has its own start date.
///
/// Rules marked CHOICE are design decisions, not facts from any fund document.
/// The cash leg uses a test token. The fund's investments are off-chain, so the
/// contract only models the cash it is given (`treasury`).
contract TokenizedFund {
    uint256 internal constant WAD = 1e18;

    // ---- rules --------------------------------------------------------------
    uint256 public constant PENALTY_DAYS = 30;          // Legacy prospectus
    uint256 public constant PENALTY_WAD = 0.25e18;      // Legacy prospectus: 25% of income
    uint256 public constant PAYMENT_DAYS = 5;           // Stanbic report: five days
    uint256 public constant EXTENDED_DAYS = 10;         // CHOICE
    uint256 public constant LARGE_SHARE_WAD = 0.25e18;  // Stanbic report: 25% of net assets
    uint256 public constant MAX_PAUSE_DAYS = 10;        // CHOICE: a pause ends by itself
    uint256 public constant MAKER_BASE = 0.004e18;      // CHOICE
    uint256 public constant MAKER_SLOPE = 0.016e18;     // CHOICE
    uint256 public constant MAKER_MAX = 0.02e18;        // CHOICE: never worse than 2%
    uint256 public constant LIQUID_FLOOR_WAD = 0.10e18; // CHOICE: cash the manager must leave

    // ---- roles ----------------------------------------------------------------
    ICash public immutable cash;
    address public immutable manager;
    address public immutable trustee;
    address public immutable maker;

    // ---- units and lots ---------------------------------------------------------
    struct Lot {
        uint256 units;
        uint256 acquiredDay;
        uint256 startIndex;     // income index when the lot was created or last claimed
    }

    mapping(address => bool) public verified;
    mapping(address => Lot[]) internal lots;
    mapping(address => uint256) internal lotHead;
    mapping(address => uint256) public balanceOf;
    mapping(address => uint256) public reserved;        // units promised to a waiting sell order
    mapping(address => uint256) public earnedUnpaid;    // income on units the holder no longer has
    uint256 public totalSupply;

    // ---- income ---------------------------------------------------------------------
    uint256 public rateWad = 0.17e18;   // annual rate, set by the manager
    uint256 public incomeIndex;         // income per unit so far, WAD
    uint256 public indexDay;

    // ---- cash -----------------------------------------------------------------------
    uint256 public treasury;            // the fund's cash
    uint256 public makerCash;           // the market maker's cash
    uint256 public investedOut;         // cash the manager has moved to investments

    // ---- sell orders (safeguard 3) -----------------------------------------------------
    struct Order {
        address seller;
        uint256 units;
        uint256 maxDiscount;
        bool queueRest;
        uint256 day;
        uint256 filled;
        uint256 queued;
        uint256 kept;
        uint256 discount;
        uint8 status;                   // 0 waiting, 1 settled, 2 cancelled
    }

    Order[] public orders;
    uint256 public orderHead;

    // ---- redemption queue ----------------------------------------------------------------
    struct Redemption {
        address holder;
        uint256 left;
        uint256 requestedDay;
        uint256 dueDay;
        bool finalised;
    }

    Redemption[] public queue;
    uint256 public pendingTotal;
    uint256 public makerPending;
    uint256 internal finaliseFrom;
    uint256 internal payHead;

    // ---- pause (safeguard 2) ------------------------------------------------------------
    struct Vote {
        bytes32 hash;
        uint256 day;
    }

    uint256 public pausedUntil;
    string public pauseReason;
    mapping(address => Vote) public pauseVote;

    // ---- events --------------------------------------------------------------------------
    event Subscribed(address indexed holder, uint256 amount);
    event UnitsMoved(address indexed from, address indexed to, uint256 units);
    event IncomeClaimed(address indexed holder, uint256 amount);
    event PenaltyCharged(address indexed holder, uint256 amount);
    event SellOrderPlaced(uint256 indexed id, address indexed seller, uint256 units);
    event SellOrderSettled(uint256 indexed id, uint256 filled, uint256 queued, uint256 kept, uint256 discount);
    event RedemptionRequested(address indexed holder, uint256 units, uint256 dueDay);
    event RedemptionPaid(address indexed holder, uint256 amount);
    event PauseVoted(address indexed by, bytes32 hash);
    event Paused(string reason, uint256 untilDay);

    constructor(address cash_, address manager_, address trustee_, address maker_) {
        require(manager_ != trustee_, "manager and trustee must differ");
        require(maker_ != manager_ && maker_ != trustee_, "maker must be separate");
        cash = ICash(cash_);
        manager = manager_;
        trustee = trustee_;
        maker = maker_;
        verified[maker_] = true;
        indexDay = today();
    }

    modifier onlyManager() {
        require(msg.sender == manager, "manager only");
        _;
    }

    modifier onlyVerified() {
        require(verified[msg.sender], "not verified");
        _;
    }

    modifier whenOpen() {
        require(!paused(), "paused");
        _;
    }

    // ---------------------------------------------------------------- time
    function today() public view virtual returns (uint256) {
        return block.timestamp / 1 days;
    }

    /// @dev 1 January 1970 was a Thursday, so day 0 has weekday 3 (Monday is 0).
    function isBusinessDay(uint256 day) public pure returns (bool) {
        return (day + 3) % 7 < 5;
    }

    function businessDaysAhead(uint256 count, uint256 fromDay) public pure returns (uint256 day) {
        day = fromDay;
        while (count > 0) {
            day++;
            if (isBusinessDay(day)) count--;
        }
    }

    function paused() public view returns (bool) {
        return today() < pausedUntil;
    }

    function _accrue() internal {
        uint256 d = today();
        if (d > indexDay) {
            incomeIndex += (rateWad * (d - indexDay)) / 365;
            indexDay = d;
        }
    }

    // ---------------------------------------------------------------- admin
    function verify(address who, bool ok) external onlyManager {
        verified[who] = ok;
    }

    function setRate(uint256 newRateWad) external onlyManager {
        _setRate(newRateWad);
    }

    function _setRate(uint256 newRateWad) internal {
        require(newRateWad <= 0.6e18, "rate too high");
        _accrue();
        rateWad = newRateWad;
    }

    /// @notice The manager moves cash to investments, but must leave a liquid floor.
    function moveToInvestments(uint256 amount) external onlyManager {
        _moveToInvestments(amount);
    }

    function _moveToInvestments(uint256 amount) internal {
        uint256 owedToHolders = totalSupply + pendingTotal;
        require(treasury >= amount + (LIQUID_FLOOR_WAD * owedToHolders) / WAD, "below liquid floor");
        treasury -= amount;
        investedOut += amount;
        require(cash.transfer(manager, amount), "cash transfer failed");
    }

    /// @notice Cash comes back from investments, with any income it earned.
    function returnFromInvestments(uint256 amount) external onlyManager {
        _returnFromInvestments(msg.sender, amount);
    }

    function _returnFromInvestments(address from, uint256 amount) internal {
        require(cash.transferFrom(from, address(this), amount), "cash transfer failed");
        treasury += amount;
        investedOut = amount > investedOut ? 0 : investedOut - amount;
    }

    // ---------------------------------------------------------------- units
    function subscribe(uint256 amount) external onlyVerified whenOpen {
        require(amount > 0, "zero amount");
        _accrue();
        _finalise();
        require(cash.transferFrom(msg.sender, address(this), amount), "cash transfer failed");
        treasury += amount;
        _mint(msg.sender, amount);
        emit Subscribed(msg.sender, amount);
    }

    function transfer(address to, uint256 units) external onlyVerified whenOpen {
        require(verified[to], "receiver not verified");
        require(to != msg.sender, "same address");
        _accrue();
        _finalise();
        _take(msg.sender, units);
        _mint(to, units);
        emit UnitsMoved(msg.sender, to, units);
    }

    function _mint(address to, uint256 units) internal {
        lots[to].push(Lot(units, today(), incomeIndex));
        balanceOf[to] += units;
        totalSupply += units;
    }

    /// @dev SAFEGUARD 1. Removes units oldest first. The leaver keeps the income earned
    /// on them, less the penalty if they were held under PENALTY_DAYS. The penalty is
    /// shared among holders who stay by raising the income index. It runs for a
    /// transfer, a market-maker sale and a redemption alike. The maker is exempt.
    function _take(address holder, uint256 units) internal {
        require(units > 0, "zero amount");
        require(units <= balanceOf[holder] - reserved[holder], "not enough free units");
        uint256 left = units;
        uint256 fee;
        uint256 head = lotHead[holder];
        uint256 todayNow = today();
        while (left > 0) {
            Lot storage lot = lots[holder][head];
            uint256 part = left < lot.units ? left : lot.units;
            uint256 earned = (part * (incomeIndex - lot.startIndex)) / WAD;
            if (holder != maker && todayNow - lot.acquiredDay < PENALTY_DAYS) {
                uint256 f = (earned * PENALTY_WAD) / WAD;
                fee += f;
                earned -= f;
            }
            earnedUnpaid[holder] += earned;
            lot.units -= part;
            left -= part;
            if (lot.units == 0) head++;
        }
        lotHead[holder] = head;
        balanceOf[holder] -= units;
        totalSupply -= units;
        if (fee > 0) {
            if (totalSupply > 0) {
                incomeIndex += (fee * WAD) / totalSupply;
            } else {
                earnedUnpaid[holder] += fee;    // nobody stayed to receive it
                fee = 0;
            }
            emit PenaltyCharged(holder, fee);
        }
    }

    // ---------------------------------------------------------------- income
    function pendingIncome(address holder) public view returns (uint256 total) {
        uint256 d = today();
        uint256 idx = d > indexDay ? incomeIndex + (rateWad * (d - indexDay)) / 365 : incomeIndex;
        total = earnedUnpaid[holder];
        Lot[] storage list = lots[holder];
        for (uint256 i = lotHead[holder]; i < list.length; i++) {
            total += (list[i].units * (idx - list[i].startIndex)) / WAD;
        }
    }

    function claimIncome() external returns (uint256 total) {
        _accrue();
        total = earnedUnpaid[msg.sender];
        earnedUnpaid[msg.sender] = 0;
        Lot[] storage list = lots[msg.sender];
        for (uint256 i = lotHead[msg.sender]; i < list.length; i++) {
            total += (list[i].units * (incomeIndex - list[i].startIndex)) / WAD;
            list[i].startIndex = incomeIndex;
        }
        require(treasury >= total, "treasury short");
        treasury -= total;
        require(cash.transfer(msg.sender, total), "cash transfer failed");
        emit IncomeClaimed(msg.sender, total);
    }

    // ---------------------------------------------------------------- safeguard 2: pause
    /// @notice Both the manager and the trustee must sign the same reason and length
    /// within a day of each other. A pause stops subscriptions, transfers, sell orders
    /// and new redemption requests. Income keeps accruing, requests already accepted
    /// are still paid, and waiting sell orders are cancelled.
    function signPause(string calldata reason, uint256 businessDays) external {
        require(msg.sender == manager || msg.sender == trustee, "not authorised");
        _signPause(msg.sender, reason, businessDays);
    }

    function _signPause(address signer, string memory reason, uint256 businessDays) internal {
        require(bytes(reason).length > 0, "reason required");
        require(businessDays >= 1 && businessDays <= MAX_PAUSE_DAYS, "bad length");
        bytes32 h = keccak256(abi.encode(reason, businessDays));
        pauseVote[signer] = Vote(h, today());
        emit PauseVoted(signer, h);
        Vote memory a = pauseVote[manager];
        Vote memory b = pauseVote[trustee];
        if (a.hash == b.hash && a.hash != bytes32(0) && today() - a.day <= 1 && today() - b.day <= 1) {
            _accrue();
            pausedUntil = businessDaysAhead(businessDays, today());
            pauseReason = reason;
            delete pauseVote[manager];
            delete pauseVote[trustee];
            _cancelOrders();
            emit Paused(reason, pausedUntil);
        }
    }

    function _cancelOrders() internal {
        for (uint256 i = orderHead; i < orders.length; i++) {
            Order storage o = orders[i];
            if (o.status == 0) {
                reserved[o.seller] -= o.units;
                o.status = 2;
                o.kept = o.units;
            }
        }
        orderHead = orders.length;
    }

    // ---------------------------------------------------------------- safeguard 3: sell orders
    function fundMaker(uint256 amount) external {
        require(msg.sender == maker, "maker only");
        _fundMaker(msg.sender, amount);
    }

    function _fundMaker(address from, uint256 amount) internal {
        require(cash.transferFrom(from, address(this), amount), "cash transfer failed");
        makerCash += amount;
    }

    /// @notice Place an order to sell to the maker. It settles at the next cut-off
    /// together with every other order, so being first gives no advantage. The units
    /// are held until then. maxDiscount is the worst price you accept, in WAD.
    function placeSellOrder(uint256 units, uint256 maxDiscount, bool queueRest)
        external onlyVerified whenOpen returns (uint256 id)
    {
        require(units > 0, "zero amount");
        require(units <= balanceOf[msg.sender] - reserved[msg.sender], "not enough free units");
        _accrue();
        _finalise();
        reserved[msg.sender] += units;
        id = orders.length;
        orders.push(Order(msg.sender, units, maxDiscount, queueRest, today(), 0, 0, 0, 0, 0));
        emit SellOrderPlaced(id, msg.sender, units);
    }

    /// @notice Average discount for the maker to buy `units` more. It rises as the
    /// maker's money turns into tokens. CHOICE.
    function makerDiscount(uint256 units) public view returns (uint256) {
        uint256 stock = balanceOf[maker] + makerPending;
        uint256 total = stock + makerCash;
        if (total == 0) return MAKER_MAX;
        uint256 before_ = (stock * WAD) / total;
        uint256 after_ = ((stock + units) * WAD) / total;
        if (after_ > WAD) after_ = WAD;
        uint256 curve = (before_ * before_ + before_ * after_ + after_ * after_) / (3 * WAD);
        uint256 d = MAKER_BASE + (MAKER_SLOPE * curve) / WAD;
        return d > MAKER_MAX ? MAKER_MAX : d;
    }

    /// @notice Settle every order placed before today. Anyone may call it.
    function settleSales() external {
        _accrue();
        _finalise();
        uint256 end = orderHead;
        uint256 d = today();
        while (end < orders.length && orders[end].day < d) end++;
        if (end == orderHead) return;
        uint256 start = orderHead;
        orderHead = end;
        _settle(start, end);
    }

    function _settle(uint256 start, uint256 end) internal {
        uint256 n = end - start;
        bool[] memory inBuy = new bool[](n);
        for (uint256 i = 0; i < n; i++) {
            Order storage o = orders[start + i];
            if (o.status == 0) inBuy[i] = true;
            if (o.status == 0) reserved[o.seller] -= o.units;
        }
        (uint256 fill, uint256 wanted, uint256 discount) = _price(start, inBuy);
        for (uint256 i = 0; i < n; i++) {
            Order storage o = orders[start + i];
            if (o.status != 0) continue;
            if (fill > 0 && inBuy[i]) {
                o.filled = fill == wanted ? o.units : (o.units * fill) / wanted;
            }
            if (o.filled > 0) {
                o.discount = discount;
                _take(o.seller, o.filled);
                _mint(maker, o.filled);
                uint256 paid = (o.filled * (WAD - discount)) / WAD;
                makerCash -= paid;
                require(cash.transfer(o.seller, paid), "cash transfer failed");
            }
            uint256 rest = o.units - o.filled;
            if (rest > 0 && o.queueRest) {
                _requestRedemption(o.seller, rest);
                o.queued = rest;
            }
            o.kept = rest - o.queued;
            o.status = 1;
            emit SellOrderSettled(start + i, o.filled, o.queued, o.kept, o.discount);
        }
    }

    /// @dev One price and one fill for everyone. Sellers whose limit is below the price
    /// drop out and the price is worked out again for the rest.
    function _price(uint256 start, bool[] memory inBuy)
        internal view returns (uint256 fill, uint256 wanted, uint256 discount)
    {
        uint256 n = inBuy.length;
        while (true) {
            wanted = 0;
            for (uint256 i = 0; i < n; i++) {
                if (inBuy[i]) wanted += orders[start + i].units;
            }
            if (wanted == 0) {
                fill = 0;
                break;
            }
            fill = wanted < makerCash ? wanted : makerCash;
            for (uint256 k = 0; k < 6; k++) {       // price and quantity depend on each other
                discount = makerDiscount(fill);
                uint256 cap = (makerCash * WAD) / (WAD - discount);
                fill = wanted < cap ? wanted : cap;
            }
            bool changed;
            for (uint256 i = 0; i < n; i++) {
                if (inBuy[i] && orders[start + i].maxDiscount < discount) {
                    inBuy[i] = false;
                    changed = true;
                }
            }
            if (!changed) break;
        }
        uint256 floorFill = wanted < WAD ? wanted : WAD;    // no dust trades below NGN 1
        if (fill < floorFill) fill = 0;
    }

    // ---------------------------------------------------------------- redemption
    function requestRedemption(uint256 units) external onlyVerified whenOpen {
        _accrue();
        _finalise();
        _requestRedemption(msg.sender, units);
    }

    /// @dev Units are cancelled on request and stop earning. CHOICE: no fund document we
    /// read says what happens to units while payment is pending.
    function _requestRedemption(address holder, uint256 units) internal {
        _take(holder, units);
        uint256 due = businessDaysAhead(PAYMENT_DAYS, today());
        queue.push(Redemption(holder, units, today(), due, false));
        pendingTotal += units;
        if (holder == maker) makerPending += units;
        emit RedemptionRequested(holder, units, due);
    }

    /// @dev The large-redemption test looks at the whole day's requests, so everyone
    /// who asked on the same day gets the same date. It runs once the day is over.
    function _finalise() internal {
        uint256 d = today();
        uint256 i = finaliseFrom;
        while (i < queue.length && queue[i].requestedDay < d) {
            uint256 day = queue[i].requestedDay;
            uint256 j = i;
            while (j < queue.length && queue[j].requestedDay == day) j++;
            bool large = pendingTotal * WAD >= LARGE_SHARE_WAD * (totalSupply + pendingTotal);
            uint256 extended = businessDaysAhead(EXTENDED_DAYS, day);
            for (uint256 k = i; k < j; k++) {
                if (large) queue[k].dueDay = extended;
                queue[k].finalised = true;
            }
            i = j;
        }
        finaliseFrom = i;
    }

    /// @notice Pay what is due, oldest day first. If cash is short, everyone who asked
    /// on the same day receives the same fraction. Anyone may call it.
    function payDue() external {
        _accrue();
        _finalise();
        uint256 d = today();
        uint256 i = payHead;
        while (i < queue.length && queue[i].left == 0) i++;
        payHead = i;
        while (i < queue.length && queue[i].finalised) {
            uint256 day = queue[i].requestedDay;
            uint256 j = i;
            uint256 need;
            while (j < queue.length && queue[j].requestedDay == day) {
                need += queue[j].left;
                j++;
            }
            if (need > 0 && queue[i].dueDay <= d) {
                bool short_ = need > treasury;
                uint256 ratio = short_ ? (treasury * WAD) / need : WAD;
                for (uint256 k = i; k < j; k++) {
                    uint256 amount = short_ ? (queue[k].left * ratio) / WAD : queue[k].left;
                    if (amount > 0) _pay(queue[k], amount);
                }
                if (short_) break;
            }
            i = j;
        }
    }

    function _pay(Redemption storage r, uint256 amount) internal {
        r.left -= amount;
        treasury -= amount;
        pendingTotal -= amount;
        if (r.holder == maker) {
            makerPending -= amount;
            makerCash += amount;
        } else {
            require(cash.transfer(r.holder, amount), "cash transfer failed");
        }
        emit RedemptionPaid(r.holder, amount);
    }

    /// @notice The maker turns the tokens it bought back into cash. Anyone may call it.
    function redeemMakerInventory() external whenOpen {
        _accrue();
        _finalise();
        uint256 free = balanceOf[maker] - reserved[maker];
        if (free > 0) _requestRedemption(maker, free);
    }

    // ---------------------------------------------------------------- views
    function queueLength() external view returns (uint256) {
        return queue.length;
    }

    function ordersLength() external view returns (uint256) {
        return orders.length;
    }

    function lotCount(address holder) external view returns (uint256) {
        return lots[holder].length - lotHead[holder];
    }
}
