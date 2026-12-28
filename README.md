# Voting Smart Contract (Task 3)

A small election: the owner adds candidates and opens and closes voting, and each address votes once.

## Run it
You need Node.js 18, 20 or 22.
```
npm install
npx hardhat test
```

## Rules
- Candidates can be added only before voting opens, so the list cannot change midway.
- At least 2 candidates are needed to open, and the maximum is 20.
- Voting goes one way: Setup, Open, Closed. It cannot be reopened.
- `onlyOwner` protects admin actions and custom errors explain each failure.

## Ties
`getWinners()` returns every candidate with the highest count. If two people tie, both names come back. I chose this because breaking a tie by list order would be unfair, and on-chain "randomness" can be manipulated. A tie can be settled with a new election (a new deployment).

If nobody voted, it reverts with `NoVotes` instead of calling everyone a winner.

## Limits
"One address, one vote" is not "one person, one vote", since a person can create many addresses. A real election would need a list of approved voters. Votes are also public while voting is open.

## Test output
![Test output](screenshots/tests.png)
