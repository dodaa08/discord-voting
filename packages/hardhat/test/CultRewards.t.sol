// SPDX-License-Identifier: MIT
pragma solidity ^0.8.17;

import {Test} from "forge-std/Test.sol";
import {CultRewards} from "../src/CultRewards.sol";
import {ICultRewards} from "../src/interfaces/ICultRewards.sol";
import {EIP712} from "@openzeppelin/contracts/utils/cryptography/EIP712.sol";
import {NonPayableContract} from "./utils/Mocks.sol";
import {console} from "forge-std/console.sol";

contract CultRewardsTest is Test, EIP712 {
    constructor() payable EIP712("CultRewards", "1") {}

    TestableCultRewards public cultRewards;

    address public user1 = makeAddr("alice");
    address public user2 = makeAddr("bob");
    address public admin = makeAddr("admin");
    uint256 internal constant INITIAL_BALANCE = 1 ether;
    uint256 internal constant TEST_AMOUNT_1 = 0.1 ether;
    uint256 internal constant TEST_AMOUNT_2 = 0.1 ether;
    uint256 internal constant TEST_ZERO_AMOUNT = 0 ether;
    bytes4 internal constant TEST_REASON = bytes4("test");
    string internal constant TEST_MEMO = "deposit";

    function setUp() public {
        cultRewards = new TestableCultRewards();

        vm.deal(user1, INITIAL_BALANCE);
        vm.deal(user2, INITIAL_BALANCE);

        vm.deal(admin, INITIAL_BALANCE);
    }

    // ==========================================================================
    //                                 totalSupply() TEST CASES
    // ==========================================================================
    function testTotalSupply_WhenNoDeposits_ShouldBeZero() public {
        assertEq(cultRewards.totalSupply(), 0);
    }

    function testFuzzTotalSupply_WithDeposits_Success(
        uint256 amount1,
        uint256 amount2
    ) public {
        // ensure both amounts are less than the starting user balance
        vm.assume(amount1 > 0 && amount1 <= INITIAL_BALANCE);
        vm.assume(amount2 > 0 && amount2 <= INITIAL_BALANCE);

        // both users deposit
        _depositAsUser1(amount1);
        _depositAsUser2(amount2);

        // check that the total supply is equal to the sum of the deposits
        assertEq(cultRewards.totalSupply(), amount1 + amount2);
    }

    // ==========================================================================
    //                                 deposit() TEST CASES
    // ==========================================================================
    function testDeposit_WithAmount_Success() public {
        // deposit funds
        _depositAsUser1(TEST_AMOUNT_1);

        // check balances
        assertEq(user1.balance, INITIAL_BALANCE - TEST_AMOUNT_1);
        assertEq(cultRewards.balanceOf(user1), TEST_AMOUNT_1);
        assertEq(address(cultRewards).balance, TEST_AMOUNT_1);
    }

    function testFuzzDeposit_WithAmount_Success(uint256 fuzzedAmount) public {
        // ensure the fuzzed amount is less than the starting user balance
        vm.assume(fuzzedAmount > 0 && fuzzedAmount <= INITIAL_BALANCE);

        // deposit funds
        _depositAsUser1(fuzzedAmount);

        // check balances
        assertEq(user1.balance, INITIAL_BALANCE - fuzzedAmount);
        assertEq(cultRewards.balanceOf(user1), fuzzedAmount);
        assertEq(address(cultRewards).balance, fuzzedAmount);
    }

    function testDeposit_WithZeroAddress_RevertsWithError() public {
        vm.expectRevert(ICultRewards.ADDRESS_ZERO.selector);

        cultRewards.deposit{value: TEST_AMOUNT_1}(
            address(0),
            TEST_REASON,
            TEST_MEMO
        );
    }

    function testDeposit_WithZeroAmount_DoesNotChangeBalance() public {
        uint256 startingContractBalance = address(cultRewards).balance;
        uint256 startingUserBalance = user1.balance;

        _depositAsUser1(TEST_ZERO_AMOUNT);

        assertEq(user1.balance, startingUserBalance);
        assertEq(address(cultRewards).balance, startingContractBalance);
    }

    // ==========================================================================
    //                             depositBatch() TEST CASES
    // ==========================================================================
    function testDepositBatch_Success() public {
        // prepare input arrays with test data
        (
            address[] memory recipients,
            uint256[] memory amounts,
            bytes4[] memory reasons,
            uint256 totalDepositAmount
        ) = _prepareDepositBatchInputs();

        // deposit funds
        vm.prank(admin);
        cultRewards.depositBatch{value: totalDepositAmount}(
            recipients,
            amounts,
            reasons,
            "batch deposit"
        );

        // protocol received funds
        assertEq(address(cultRewards).balance, totalDepositAmount);

        // protocol incremented user balances
        assertEq(cultRewards.balanceOf(user1), amounts[0]);
        assertEq(cultRewards.balanceOf(user2), amounts[1]);

        // admin balance decreased because they deposited on behalf of users
        assertEq(admin.balance, INITIAL_BALANCE - totalDepositAmount);
    }

    function testFuzzDepositBatch_WithAmount_Success(
        uint256 amount1,
        uint256 amount2
    ) public {
        // ensure amounts are smaller than starting balance
        vm.assume(amount1 > 0 && amount1 <= INITIAL_BALANCE);
        vm.assume(amount2 > 0 && amount2 <= INITIAL_BALANCE);
        vm.assume(amount1 + amount2 <= INITIAL_BALANCE);

        // prepare input arrays with test data
        (
            address[] memory recipients,
            uint256[] memory amounts,
            bytes4[] memory reasons,
            uint256 totalDepositAmount
        ) = _prepareDepositBatchInputs();

        // update amounts with fuzzed values
        amounts[0] = amount1;
        amounts[1] = amount2;
        totalDepositAmount = amounts[0] + amounts[1];

        vm.startPrank(admin);

        cultRewards.depositBatch{value: totalDepositAmount}(
            recipients,
            amounts,
            reasons,
            "batch deposit"
        );

        // contract received funds
        assertEq(address(cultRewards).balance, totalDepositAmount);

        // contract incremented user balances
        assertEq(cultRewards.balanceOf(user1), amounts[0]);
        assertEq(cultRewards.balanceOf(user2), amounts[1]);

        // admin balance decreased because they deposited on behalf of users
        assertEq(admin.balance, INITIAL_BALANCE - totalDepositAmount);
        vm.stopPrank();
    }

    function testDepositBatch_WithZeroAddress_RevertsWithError() public {
        // prepare input arrays with test data
        (
            address[] memory recipients,
            uint256[] memory amounts,
            bytes4[] memory reasons,
            uint256 totalDepositAmount
        ) = _prepareDepositBatchInputs();

        // set one recipient to address(0)
        recipients[1] = address(0);

        vm.startPrank(admin);

        // should revert because one of the recipients is address(0)
        vm.expectRevert(ICultRewards.ADDRESS_ZERO.selector);
        cultRewards.depositBatch{value: totalDepositAmount}(
            recipients,
            amounts,
            reasons,
            "batch deposit"
        );
        vm.stopPrank();
    }

    function testDepositBatch_WithMismatchedArrays_RevertsWithError() public {
        // prepare input arrays with test data
        (
            address[] memory recipients, // ignore amounts array as we will define it below
            ,
            bytes4[] memory reasons,
            uint256 totalDepositAmount
        ) = _prepareDepositBatchInputs();

        // add extra funds so arrays are mismatched
        uint256[] memory amounts = new uint256[](3);
        amounts[0] = amounts[0];
        amounts[1] = amounts[1];
        amounts[2] = TEST_AMOUNT_2;

        vm.startPrank(admin);

        // expect ARRAY_LENGTH_MISMATCH because amounts[] has more elements than recipients[] and reasons[]
        vm.expectRevert(ICultRewards.ARRAY_LENGTH_MISMATCH.selector);
        cultRewards.depositBatch{value: totalDepositAmount}(
            recipients,
            amounts,
            reasons,
            "batch deposit"
        );
        vm.stopPrank();
    }

    function testDepositBatch_WithMismatchedMessageValueAndAmounts_RevertsWithError()
        public
    {
        // prepare input arrays with test data
        (
            address[] memory recipients,
            uint256[] memory amounts,
            bytes4[] memory reasons,
            uint256 totalDepositAmount
        ) = _prepareDepositBatchInputs();

        // add extra funds to the total deposit amount so it doesn't match the sum of amounts[]
        totalDepositAmount += TEST_AMOUNT_2;

        vm.startPrank(admin);

        // expect revert because message.value != sum(amounts[])
        vm.expectRevert(ICultRewards.INVALID_DEPOSIT.selector);
        cultRewards.depositBatch{value: totalDepositAmount}(
            recipients,
            amounts,
            reasons,
            "batch deposit"
        );
        vm.stopPrank();
    }

    // ==========================================================================
    //                               withdraw() TEST CASES
    // ==========================================================================
    function testWithdraw_WithValidInput_Success() public {
        // deposit funds
        _depositAsUser1(TEST_AMOUNT_1);

        uint256 balanceBeforeWithdrawal = user1.balance;

        // withdraw deposited amount
        vm.startPrank(user1);
        cultRewards.withdraw(user1, TEST_AMOUNT_1);
        vm.stopPrank();

        // user received the withdrawn amount
        assertEq(user1.balance, balanceBeforeWithdrawal + TEST_AMOUNT_1);
    }

    function testWithdraw_WithZeroAmount_WithdrawsZero() public {
        // deposit funds
        _depositAsUser1(TEST_ZERO_AMOUNT);

        uint256 balanceBeforeWithdrawal = user1.balance;

        // withdraw zero amount
        vm.prank(user1);
        cultRewards.withdraw(user1, TEST_ZERO_AMOUNT);

        // assert that the user balance remains unchanged
        assertEq(user1.balance, balanceBeforeWithdrawal);
    }

    function testWithdraw_WithExcessAmount_RevertsWithError() public {
        uint256 excessAmount = 0.1 ether;

        // deposit funds
        _depositAsUser1(TEST_AMOUNT_1);

        vm.startPrank(user1);

        // expect revert because user is trying to withdraw more than their balance
        vm.expectRevert(ICultRewards.INVALID_WITHDRAW.selector);
        cultRewards.withdraw(user1, TEST_AMOUNT_1 + excessAmount);
        vm.stopPrank();
    }

    function testWithdraw_WithZeroAddress_RevertsWithError() public {
        // deposit funds
        _depositAsUser1(TEST_AMOUNT_1);

        vm.startPrank(user1);

        // revert because user is trying to withdraw to address(0)
        vm.expectRevert(ICultRewards.ADDRESS_ZERO.selector);
        cultRewards.withdraw(address(0), TEST_AMOUNT_1);
        vm.stopPrank();
    }

    function testFuzzWithdraw_WithAmount_Success(uint256 fuzzedAmount) public {
        // ensure the fuzzed amount is less than the starting user balance
        vm.assume(fuzzedAmount > 0 && fuzzedAmount <= INITIAL_BALANCE);

        // deposit funds
        _depositAsUser1(fuzzedAmount);

        uint256 balanceBeforeWtihdrawal = user1.balance;

        // withdraw the deposited amount
        vm.prank(user1);
        cultRewards.withdrawFor(user1, fuzzedAmount);

        // assert that the user received the withdrawn amount
        assertEq(user1.balance, balanceBeforeWtihdrawal + fuzzedAmount);
    }

    function testFuzzWithdraw_WithExcessAmount_RevertsWithError(
        uint256 fuzzedAmount,
        uint256 fuzzedExcessAmount
    ) public {
        vm.assume(fuzzedAmount > 0 && fuzzedAmount <= INITIAL_BALANCE);
        vm.assume(
            fuzzedExcessAmount > 0 && fuzzedExcessAmount <= INITIAL_BALANCE
        );

        // deposit funds
        _depositAsUser1(fuzzedAmount);

        vm.startPrank(user1);

        // revert because user is trying to withdraw more than their balance
        vm.expectRevert(ICultRewards.INVALID_WITHDRAW.selector);
        cultRewards.withdrawFor(user1, fuzzedAmount + fuzzedExcessAmount);
        vm.stopPrank();
    }

    function testWithdrawal_WithRevertingRecipient_RevertsWithTransferFailed()
        public
    {
        address nonPayable = address(new NonPayableContract());

        // deposit funds
        _depositAsUser1(TEST_AMOUNT_1);

        vm.startPrank(user1);

        // revert because the recipient is non-payable (i.e., cannot receive ETH)
        vm.expectRevert(ICultRewards.TRANSFER_FAILED.selector);
        cultRewards.withdraw(nonPayable, TEST_AMOUNT_1);
        vm.stopPrank();
    }

    function testWithdrawal_WithRevertingRecipient_RevertsAndDoesNotAlterBalance()
        public
    {
        address nonPayable = address(new NonPayableContract());

        _depositAsUser1(TEST_AMOUNT_1);

        // attempt to withdraw to a non-payable recipient
        vm.startPrank(user1);

        // reverts because the recipient is non-payable (i.e., cannot receive ETH)
        vm.expectRevert(ICultRewards.TRANSFER_FAILED.selector);
        cultRewards.withdraw(nonPayable, TEST_AMOUNT_1);

        // user balance remains unchanged
        assertEq(cultRewards.balanceOf(user1), TEST_AMOUNT_1);

        // contract balance remains unchanged
        assertEq(address(cultRewards).balance, TEST_AMOUNT_1);
    }

    // ==========================================================================
    //                            withdrawFor() TEST CASES
    // ==========================================================================

    function testWithdrawFor_WithValidInput_Success() public {
        // deposit funds
        _depositAsUser1(TEST_AMOUNT_1);

        uint256 balanceBeforeWithdrawal = user1.balance;

        vm.startPrank(admin);

        // withdraw the deposited amount
        cultRewards.withdrawFor(user1, TEST_AMOUNT_1);

        // user received the withdrawn amount
        assertEq(user1.balance, balanceBeforeWithdrawal + TEST_AMOUNT_1);
        vm.stopPrank();
    }

    function testFuzzWithdrawFor_WithAmount_Success(
        uint256 fuzzedAmount
    ) public {
        vm.assume(fuzzedAmount > 0 && fuzzedAmount <= INITIAL_BALANCE);

        _depositAsUser1(fuzzedAmount);

        uint256 balanceBeforeWithdrawal = user1.balance;

        // withdraw the deposited amount
        vm.startPrank(admin);
        cultRewards.withdrawFor(user1, fuzzedAmount);
        vm.stopPrank();

        // user received the withdrawn amount
        assertEq(user1.balance, balanceBeforeWithdrawal + fuzzedAmount);
    }

    function testWithdrawFor_WithValidInputAndNonPayableRecipient_Reverts()
        public
    {
        address nonPayable = address(new NonPayableContract());


        // deposit on behalf of a non-payable recipient
        vm.deal(nonPayable, TEST_AMOUNT_1);
        _deposit(nonPayable, TEST_AMOUNT_1);

        vm.startPrank(admin);

        // revert because the recipient is non-payable (i.e., cannot receive ETH)
        vm.expectRevert(ICultRewards.TRANSFER_FAILED.selector);
        cultRewards.withdrawFor(nonPayable, TEST_AMOUNT_1);
        vm.stopPrank();
    }

    function testWithdrawFor_WithZeroAmount_BalanceRemainsUnchanged() public {
        // deposit funds
        _depositAsUser1(TEST_ZERO_AMOUNT);

        uint256 balanceBeforeWithdrawal = user1.balance;

        // withdraw zero
        vm.startPrank(admin);
        cultRewards.withdrawFor(user1, TEST_ZERO_AMOUNT);
        vm.stopPrank();

        // user balance remains unchanged
        assertEq(user1.balance, balanceBeforeWithdrawal);
    }

    function testWithdrawFor_WithExcessAmount_RevertsWithError() public {
        uint256 excessAmount = 0.1 ether;

        // deposit funds
        _depositAsUser1(TEST_AMOUNT_1);

        // attempt to withdraw more than the deposited amount
        vm.startPrank(admin);

        // revert because user is trying to withdraw more than their balance
        vm.expectRevert(ICultRewards.INVALID_WITHDRAW.selector);
        cultRewards.withdrawFor(user1, TEST_AMOUNT_1 + excessAmount);
        vm.stopPrank();
    }

    function testWithdrawFor_WithZeroAddress_RevertsWithError() public {
        // deposit funds
        _depositAsUser1(TEST_AMOUNT_1);

        vm.startPrank(admin);

        // revert because user is trying to withdraw to address(0)
        vm.expectRevert(ICultRewards.ADDRESS_ZERO.selector);
        cultRewards.withdrawFor(address(0), TEST_AMOUNT_1);
        vm.stopPrank();
    }

    // ==========================================================================
    //                          withdrawWithSig() TEST CASES
    // ==========================================================================
    function testWithdrawWithSig_ValidSignature_Success() public {
        uint256 pk = 0xA11CE;
        address from = vm.addr(pk);
        address to = makeAddr("to");
        uint256 amount = TEST_AMOUNT_2;
        uint256 deadline = block.timestamp + 1 hours;

        _fundAccount(pk, from, amount);
        (pk, from, amount);
        uint256 nonce = cultRewards.nonces(from);
        (uint8 v, bytes32 r, bytes32 s) = _signWithdrawStruct(
            pk,
            from,
            to,
            amount,
            nonce,
            deadline
        );

        vm.prank(from);
        cultRewards.withdrawWithSig(from, to, amount, deadline, v, r, s);

        assertEq(cultRewards.balanceOf(from), 0);
        assertEq(to.balance, amount);
        assertEq(cultRewards.nonces(from), nonce + 1);
    }

    function testWithdrawWithSig_WithInvalidSignature_RevertsWithError()
        public
    {
        uint256 pk = 0xA11CE;
        address from = vm.addr(pk);
        address to = makeAddr("to");
        uint256 amount = TEST_AMOUNT_2;
        uint256 deadline = block.timestamp + 1 hours;

        _fundAccount(pk, from, amount);
        (pk, from, amount);
        uint256 nonce = cultRewards.nonces(from);
        (uint8 v, bytes32 r, bytes32 s) = _signWithdrawStruct(
            pk,
            from,
            to,
            amount,
            nonce,
            deadline
        );
        r = bytes32("1"); // invalidate signature

        vm.prank(from);
        vm.expectRevert(ICultRewards.INVALID_SIGNATURE.selector);
        cultRewards.withdrawWithSig(from, to, amount, deadline, v, r, s);
    }

    function testWithdrawWithSig_WithValidSignatureMismatchedNonce_RevertsWithError()
        public
    {
        uint256 pk = 0xA11CE;
        address from = vm.addr(pk);
        address to = makeAddr("to");
        uint256 amount = 0.2 ether;
        uint256 deadline = block.timestamp + 1 hours;

        _fundAccount(pk, from, amount);
        (pk, from, amount);
        uint256 invalidNonce = cultRewards.nonces(from) + 1; // bump manually
        (uint8 v, bytes32 r, bytes32 s) = _signWithdrawStruct(
            pk,
            from,
            to,
            amount,
            invalidNonce,
            deadline
        );

        vm.prank(from);
        vm.expectRevert(ICultRewards.INVALID_SIGNATURE.selector);
        cultRewards.withdrawWithSig(from, to, amount, deadline, v, r, s);
    }

    function testWithdrawWithSig_WithExpiredSignature_RevertsWithError()
        public
    {
        uint256 pk = 0xA11CE;
        address from = vm.addr(pk);
        address to = makeAddr("to");
        uint256 amount = 0.2 ether;
        uint256 deadline = block.timestamp + 1 hours;

        _fundAccount(pk, from, amount);
        (pk, from, amount);
        uint256 nonce = cultRewards.nonces(from);

        vm.warp(block.timestamp + 2 hours); // simulate deadline expiry
        (uint8 v, bytes32 r, bytes32 s) = _signWithdrawStruct(
            pk,
            from,
            to,
            amount,
            nonce,
            deadline
        );
        r = bytes32("1"); // force failure

        vm.prank(from);
        vm.expectRevert(ICultRewards.SIGNATURE_DEADLINE_EXPIRED.selector);
        cultRewards.withdrawWithSig(from, to, amount, deadline, v, r, s);
    }

    function testWithdrawWithSig_ValidSignatureAndZeroAddress_RevertsWithError()
        public
    {
        uint256 pk = 0xA11CE;
        address from = vm.addr(pk);
        uint256 amount = 0.2 ether;
        uint256 deadline = block.timestamp + 1 hours;

        _fundAccount(pk, from, amount);
        uint256 nonce = cultRewards.nonces(from);
        (uint8 v, bytes32 r, bytes32 s) = _signWithdrawStruct(
            pk,
            from,
            address(0),
            amount,
            nonce,
            deadline
        );

        vm.prank(from);
        vm.expectRevert(ICultRewards.ADDRESS_ZERO.selector);
        cultRewards.withdrawWithSig(
            from,
            address(0),
            amount,
            deadline,
            v,
            r,
            s
        );
    }

    function testWithdrawWithSig_ValidSignatureAndExcessBalance_RevertsWithError()
        public
    {
        uint256 pk = 0xA11CE;
        address from = vm.addr(pk);
        address to = makeAddr("to");
        uint256 initialAmount = 0.2 ether;
        uint256 deadline = block.timestamp + 1 hours;

        _fundAccount(pk, from, initialAmount);
        uint256 nonce = cultRewards.nonces(from);
        uint256 excessAmount = initialAmount + 0.1 ether;

        (uint8 v, bytes32 r, bytes32 s) = _signWithdrawStruct(
            pk,
            from,
            to,
            excessAmount,
            nonce,
            deadline
        );

        vm.prank(from);
        vm.expectRevert(ICultRewards.INVALID_WITHDRAW.selector);
        cultRewards.withdrawWithSig(from, to, excessAmount, deadline, v, r, s);
    }

    function testWithdrawWithSig_ValidSignatureZeroAmount_DoesNotRevert()
        public
    {
        uint256 pk = 0xA11CE;
        address from = vm.addr(pk);
        address to = makeAddr("to");
        uint256 amount = 0;
        uint256 deadline = block.timestamp + 1 hours;

        _fundAccount(pk, from, amount);
        uint256 nonce = cultRewards.nonces(from);
        (uint8 v, bytes32 r, bytes32 s) = _signWithdrawStruct(
            pk,
            from,
            to,
            amount,
            nonce,
            deadline
        );

        vm.prank(from);
        cultRewards.withdrawWithSig(from, to, amount, deadline, v, r, s);

        assertEq(cultRewards.balanceOf(from), 0);
        assertEq(to.balance, amount);
        assertEq(cultRewards.nonces(from), nonce + 1);
    }

    function testWithdrawWithSig_ValidSignatureNonPayableRecipient_RevertsWithError()
        public
    {
        uint256 pk = 0xA11CE;
        address from = vm.addr(pk);
        address to = address(new NonPayableContract());
        uint256 amount = 0.2 ether;
        uint256 deadline = block.timestamp + 1 hours;

        _fundAccount(pk, from, amount);
        uint256 nonce = cultRewards.nonces(from);
        (uint8 v, bytes32 r, bytes32 s) = _signWithdrawStruct(
            pk,
            from,
            to,
            amount,
            nonce,
            deadline
        );

        vm.prank(from);
        vm.expectRevert(ICultRewards.TRANSFER_FAILED.selector);
        cultRewards.withdrawWithSig(from, to, amount, deadline, v, r, s);
    }

    // ==========================================================================
    //                            Helper Functions
    // ==========================================================================
    function _deposit(address user, uint256 amount) internal {
        vm.prank(user);
        cultRewards.deposit{value: amount}(user, TEST_REASON, TEST_MEMO);
    }

    function _depositAsUser1(uint256 amount) internal {
        _deposit(user1, amount);
    }

    function _depositAsUser2(uint256 amount) internal {
        _deposit(user2, amount);
    }

    function _depositAndAssert(address user, uint256 amount) internal {
        uint256 initialUserBalance = user.balance;
        uint256 initialContractBalance = address(cultRewards).balance;

        vm.prank(user);
        cultRewards.deposit{value: amount}(user, TEST_REASON, TEST_MEMO);

        assertEq(address(cultRewards).balance, initialContractBalance + amount);
        assertEq(cultRewards.balanceOf(user), amount);
        assertEq(user.balance, initialUserBalance - amount);
    }

    function _signWithdrawStruct(
        uint256 privateKey,
        address from,
        address to,
        uint256 amount,
        uint256 nonce,
        uint256 deadline
    ) internal view returns (uint8 v, bytes32 r, bytes32 s) {
        bytes32 structHash = keccak256(
            abi.encode(
                cultRewards.WITHDRAW_TYPEHASH(),
                from,
                to,
                amount,
                nonce,
                deadline
            )
        );
        bytes32 digest = cultRewards.getTypedDataHash(structHash);
        return vm.sign(privateKey, digest);
    }

    function _fundAccount(
        uint256 privateKey,
        address from,
        uint256 amount
    ) internal {
        vm.deal(from, amount);
        vm.prank(from);
        cultRewards.deposit{value: amount}(from, bytes4("sig"), "sig deposit");
    }

    function _prepareDepositBatchInputs()
        internal
        view
        returns (
            address[] memory recipients,
            uint256[] memory amounts,
            bytes4[] memory reasons,
            uint256 totalDepositAmount
        )
    {
        recipients = new address[](2);
        amounts = new uint256[](2);
        reasons = new bytes4[](2);

        recipients[0] = user1;
        recipients[1] = user2;

        amounts[0] = TEST_AMOUNT_1;
        amounts[1] = TEST_AMOUNT_2;

        reasons[0] = TEST_REASON;
        reasons[1] = TEST_REASON;

        totalDepositAmount = amounts[0] + amounts[1];
    }
}

contract TestableCultRewards is CultRewards {
    function getTypedDataHash(
        bytes32 structHash
    ) external view returns (bytes32) {
        return _hashTypedDataV4(structHash);
    }
}