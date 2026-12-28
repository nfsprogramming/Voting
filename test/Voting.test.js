const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("Voting", function () {
  let voting, owner, v1, v2, v3;

  beforeEach(async function () {
    [owner, v1, v2, v3] = await ethers.getSigners();
    voting = await ethers.deployContract("Voting");
    await voting.addCandidate("Asha");
    await voting.addCandidate("Ravi");
  });

  const fails = (tx, error) => expect(tx).to.be.revertedWithCustomError(voting, error);

  it("blocks a non-owner from adding, opening or closing", async function () {
    await fails(voting.connect(v1).addCandidate("Me"), "NotOwner");
    await fails(voting.connect(v1).openVoting(), "NotOwner");
    await voting.openVoting();
    await fails(voting.connect(v1).closeVoting(), "NotOwner");
  });

  it("blocks voting before it opens", async function () {
    await fails(voting.connect(v1).vote(0), "WrongState");
  });

  it("blocks voting after it closes", async function () {
    await voting.openVoting();
    await voting.closeVoting();
    await fails(voting.connect(v1).vote(0), "WrongState");
  });

  it("blocks double voting", async function () {
    await voting.openVoting();
    await voting.connect(v1).vote(0);
    await fails(voting.connect(v1).vote(1), "AlreadyVoted");
  });

  it("rejects a candidate that does not exist", async function () {
    await voting.openVoting();
    await fails(voting.connect(v1).vote(9), "InvalidCandidate");
  });

  it("emits an event for a vote", async function () {
    await voting.openVoting();
    await expect(voting.connect(v1).vote(1)).to.emit(voting, "Voted").withArgs(v1.address, 1);
  });

  it("returns the correct winner", async function () {
    await voting.openVoting();
    await voting.connect(v1).vote(1);
    await voting.connect(v2).vote(1);
    await voting.connect(v3).vote(0);
    await voting.closeVoting();
    expect(await voting.getWinners()).to.deep.equal(["Ravi"]);
  });

  it("returns all tied candidates", async function () {
    await voting.openVoting();
    await voting.connect(v1).vote(0);
    await voting.connect(v2).vote(1);
    await voting.closeVoting();
    expect(await voting.getWinners()).to.deep.equal(["Asha", "Ravi"]);
  });

  it("hides the winner while voting is open", async function () {
    await voting.openVoting();
    await fails(voting.getWinners(), "WrongState");
  });

  it("has no winner when nobody voted", async function () {
    await voting.openVoting();
    await voting.closeVoting();
    await fails(voting.getWinners(), "NoVotes");
  });
});
