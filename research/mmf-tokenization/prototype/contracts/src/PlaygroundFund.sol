// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {TokenizedFund} from "./TokenizedFund.sol";

/// @title PlaygroundFund
/// @notice FOR A SHARED PUBLIC TEST NETWORK ONLY. Same rules as TokenizedFund, with three
/// changes so anyone can try every case without waiting days or holding special keys:
///  1. a shared test clock: anyone can move time forward (the clock never goes back, and it
///     is shared, so another visitor may have moved it);
///  2. anyone can become a verified holder;
///  3. anyone can act as the manager, the trustee or the market maker.
/// None of this is how the real fund would run. The fund's rules are inherited unchanged.
contract PlaygroundFund is TokenizedFund {
    uint256 public constant MAX_JUMP_DAYS = 60;

    uint256 public dayOffset;

    event DaysAdvanced(address indexed by, uint256 days_, uint256 newToday);

    constructor(address cash_, address manager_, address trustee_, address maker_)
        TokenizedFund(cash_, manager_, trustee_, maker_)
    {}

    /// @dev The shared test clock: real time plus whatever visitors have added.
    function today() public view override returns (uint256) {
        return block.timestamp / 1 days + dayOffset;
    }

    /// @notice Move the shared clock forward. Income, penalties, pauses, cut-offs and
    /// payment dates all follow it.
    function advanceDays(uint256 count) external {
        require(count >= 1 && count <= MAX_JUMP_DAYS, "1 to 60 days");
        dayOffset += count;
        emit DaysAdvanced(msg.sender, count, today());
    }

    function weekday() external view returns (string memory) {
        string[7] memory names = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
        return names[(today() + 3) % 7];
    }

    /// @notice Become a verified holder (the real fund checks identity first).
    function joinAsHolder() external {
        verified[msg.sender] = true;
    }

    /// @notice Sign a pause as the manager. Someone must also sign as the trustee.
    function playSignPauseAsManager(string calldata reason, uint256 businessDays) external {
        _signPause(manager, reason, businessDays);
    }

    function playSignPauseAsTrustee(string calldata reason, uint256 businessDays) external {
        _signPause(trustee, reason, businessDays);
    }

    /// @notice Act as the market maker: add test naira to its cash.
    function playFundMaker(uint256 amount) external {
        _fundMaker(msg.sender, amount);
    }

    /// @notice Act as the manager: move cash out of the fund into investments (the cash
    /// goes to the manager's address, which nobody controls in the playground).
    function playMoveToInvestments(uint256 amount) external {
        _moveToInvestments(amount);
    }

    /// @notice Act as the manager: bring cash back from investments (you supply the test naira).
    function playReturnFromInvestments(uint256 amount) external {
        _returnFromInvestments(msg.sender, amount);
    }

    function playSetRate(uint256 newRateWad) external {
        _setRate(newRateWad);
    }
}
