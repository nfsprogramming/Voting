// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

contract Voting {
    struct Candidate {
        string name;
        uint256 votes;
    }

    enum State { Setup, Open, Closed }

    // A limit keeps the winner loop from ever running out of gas
    uint256 public constant MAX_CANDIDATES = 20;

    address public immutable owner;
    State public state;
    Candidate[] public candidates;
    mapping(address => bool) public hasVoted;

    error NotOwner();
    error WrongState();
    error AlreadyVoted();
    error InvalidCandidate();
    error EmptyName();
    error TooManyCandidates();
    error NotEnoughCandidates();
    error NoVotes();

    event CandidateAdded(uint256 indexed id, string name);
    event VotingOpened();
    event VotingClosed();
    event Voted(address indexed voter, uint256 indexed candidateId);

    modifier onlyOwner() {
        if (msg.sender != owner) revert NotOwner();
        _;
    }

    modifier inState(State expected) {
        if (state != expected) revert WrongState();
        _;
    }

    constructor() {
        owner = msg.sender;
    }

    function addCandidate(string calldata name) external onlyOwner inState(State.Setup) {
        if (bytes(name).length == 0) revert EmptyName();
        if (candidates.length >= MAX_CANDIDATES) revert TooManyCandidates();
        candidates.push(Candidate(name, 0));
        emit CandidateAdded(candidates.length - 1, name);
    }

    function openVoting() external onlyOwner inState(State.Setup) {
        if (candidates.length < 2) revert NotEnoughCandidates();
        state = State.Open;
        emit VotingOpened();
    }

    function closeVoting() external onlyOwner inState(State.Open) {
        state = State.Closed;
        emit VotingClosed();
    }

    function vote(uint256 candidateId) external inState(State.Open) {
        if (hasVoted[msg.sender]) revert AlreadyVoted();
        if (candidateId >= candidates.length) revert InvalidCandidate();

        hasVoted[msg.sender] = true;
        candidates[candidateId].votes += 1;
        emit Voted(msg.sender, candidateId);
    }

    /// @notice Returns every candidate with the top score, so a tie returns more than one
    function getWinners() external view inState(State.Closed) returns (string[] memory winners) {
        uint256 highest;
        uint256 count;
        for (uint256 i = 0; i < candidates.length; i++) {
            uint256 v = candidates[i].votes;
            if (v > highest) {
                highest = v;
                count = 1;
            } else if (v == highest) {
                count++;
            }
        }
        if (highest == 0) revert NoVotes();

        winners = new string[](count);
        uint256 j;
        for (uint256 i = 0; i < candidates.length; i++) {
            if (candidates[i].votes == highest) winners[j++] = candidates[i].name;
        }
    }
}
