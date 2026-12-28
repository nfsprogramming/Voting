require("@nomicfoundation/hardhat-toolbox");

// Only the local Hardhat network is used, so there are no keys in this project
module.exports = {
  solidity: {
    version: "0.8.28",
    settings: { evmVersion: "cancun" },
  },
};
