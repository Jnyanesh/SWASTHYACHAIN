# SwasthyaChain : Health Records Management Using Blockchain

## Introduction
The aim of this framework is to implement blockchain technology for Electronic Health Records (EHR) and provide secure storage of electronic records by defining granular access rules for the users. 

This upgraded version of SwasthyaChain introduces **Peer Reviews** and **Access Revocation**. Patients retain complete ownership of their data and can selectively grant or revoke access to registered doctors. Doctors with active access can collaborate by reading peer reviews left by other authorized doctors and writing their own clinical notes securely on the blockchain.

---

## Features
- **Patient Registration & Data Ownership**: Patients register their identity and initial medical records securely.
- **Granular Access Control**: Patients can explicitly grant EMR access to specific doctors.
- **Access Revocation**: Patients can instantly sever a doctor's access to their records at any time.
- **Doctor Peer Reviews**: Doctors can write clinical notes. They can also view a read-only list of peer reviews from other doctors currently authorized by the patient, allowing for a complete clinical picture.
- **Case-Insensitive Login**: Robust MetaMask address validation preventing duplicate registrations and login loops.
- **Dynamic Contract Loading**: The frontend automatically connects to the deployed smart contract without needing manual address hardcoding.

---

## Installation From Scratch

The project requires NodeJS and npm to work. 

### 1. Node.js & Dependencies
1. Download and install [Node.js](https://nodejs.org/).
2. Open your terminal, navigate to the project directory (`app/`), and run:
   ```bash
   npm install
   ```

### 2. Ganache (Local Blockchain)
1. Go to the [Ganache homepage](https://truffleframework.com/ganache) and download the application.
2. Install and open Ganache. Click **Quickstart** or configure a workspace.
3. Click on the **Settings (Gear Icon)** in the top right corner.
   - Under **Server** tab: Set Hostname to `127.0.0.1` and Port to `8545`.
   - Enable **Automine**.
   - Under **Accounts & Keys** tab: Enable Autogenerate HD Mnemonic.

### 3. Truffle Framework
1. Install Truffle globally by running the following command in your terminal:
   ```bash
   npm install -g truffle
   ```

### 4. Metamask (Browser Wallet)
1. Install the [MetaMask extension](http://metamask.io/) for your web browser (Chrome, Firefox, Brave).
2. Follow the setup instructions to create a new wallet.
3. In MetaMask, click the network dropdown at the top and click **Add Network** -> **Add a network manually**.
   - Network Name: Ganache Local
   - New RPC URL: `http://127.0.0.1:8545`
   - Chain ID: `1337` (or `5777` depending on your Ganache settings)
   - Currency Symbol: ETH
4. Click Save and switch to this new network.
5. Import accounts into MetaMask by copying the **Private Keys** from your Ganache application (click the key icon next to the fake accounts) and pasting them into MetaMask's "Import Account" screen. Import at least 2 or 3 accounts so you can simulate different patients and doctors.

---

## Getting the dApp Running

### 1. Compile & Deploy Smart Contracts
Open a terminal in the `app/` directory and run:
```bash
npx truffle compile
npx truffle migrate --reset
```
*(Note: Every time you restart Ganache, you must run `truffle migrate --reset` to deploy fresh contracts to your local blockchain).*

### 2. Start the Frontend Server
Because `bs-config.json` is pre-configured, the frontend will automatically fetch the correct smart contract address deployed by Truffle. You do not need to hardcode it!

In the `app/` directory, start the local server:
```bash
npm start
```
Your browser should automatically open to `localhost:3000`.

### 3. Test the Application
1. Connect MetaMask to `localhost:3000`.
2. Using Account 1, register as a **Patient**.
3. Switch MetaMask to Account 2, and register as a **Doctor**.
4. Log back in as the Patient, and **Grant Access** to the Doctor.
5. Log in as the Doctor to view the patient's record, write a review, and see peer reviews.
6. Log in as the Patient and click **Revoke** to test removing the Doctor's access!
