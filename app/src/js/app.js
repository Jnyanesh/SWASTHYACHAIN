var web3;
var contractInstance;
var currentAccount;
var currentChainId;
var agentContractAddress = '0x34A226fB75265e408567a360D0F86d8B3D70B123';
var agentAbi = [{"constant":true,"inputs":[{"name":"","type":"address"},{"name":"","type":"address"}],"name":"patientToDoctorReviews","outputs":[{"name":"","type":"string"}],"payable":false,"stateMutability":"view","type":"function"},{"constant":true,"inputs":[{"name":"","type":"uint256"}],"name":"doctorList","outputs":[{"name":"","type":"address"}],"payable":false,"stateMutability":"view","type":"function"},{"constant":true,"inputs":[{"name":"","type":"address"}],"name":"doctorInfo","outputs":[{"name":"name","type":"string"},{"name":"age","type":"uint256"}],"payable":false,"stateMutability":"view","type":"function"},{"constant":true,"inputs":[{"name":"","type":"address"}],"name":"patientInfo","outputs":[{"name":"name","type":"string"},{"name":"age","type":"uint256"},{"name":"record","type":"string"}],"payable":false,"stateMutability":"view","type":"function"},{"constant":true,"inputs":[{"name":"","type":"uint256"}],"name":"patientList","outputs":[{"name":"","type":"address"}],"payable":false,"stateMutability":"view","type":"function"},{"constant":false,"inputs":[{"name":"_name","type":"string"},{"name":"_age","type":"uint256"},{"name":"_designation","type":"uint256"},{"name":"_record","type":"string"}],"name":"add_agent","outputs":[],"payable":false,"stateMutability":"nonpayable","type":"function"},{"constant":true,"inputs":[{"name":"addr","type":"address"}],"name":"get_patient","outputs":[{"name":"","type":"string"},{"name":"","type":"uint256"},{"name":"","type":"string"}],"payable":false,"stateMutability":"view","type":"function"},{"constant":true,"inputs":[{"name":"addr","type":"address"}],"name":"get_doctor","outputs":[{"name":"","type":"string"},{"name":"","type":"uint256"}],"payable":false,"stateMutability":"view","type":"function"},{"constant":false,"inputs":[{"name":"doctor","type":"address"}],"name":"grant_access","outputs":[],"payable":false,"stateMutability":"nonpayable","type":"function"},{"constant":false,"inputs":[{"name":"doctor","type":"address"}],"name":"revoke_access","outputs":[],"payable":false,"stateMutability":"nonpayable","type":"function"},{"constant":true,"inputs":[{"name":"addr","type":"address"}],"name":"get_accessed_doctorlist_for_patient","outputs":[{"name":"","type":"address[]"}],"payable":false,"stateMutability":"view","type":"function"},{"constant":true,"inputs":[{"name":"addr","type":"address"}],"name":"get_accessed_patientlist_for_doctor","outputs":[{"name":"","type":"address[]"}],"payable":false,"stateMutability":"view","type":"function"},{"constant":true,"inputs":[],"name":"get_patient_list","outputs":[{"name":"","type":"address[]"}],"payable":false,"stateMutability":"view","type":"function"},{"constant":true,"inputs":[],"name":"get_doctor_list","outputs":[{"name":"","type":"address[]"}],"payable":false,"stateMutability":"view","type":"function"},{"constant":false,"inputs":[{"name":"patient","type":"address"},{"name":"review","type":"string"}],"name":"update_patient_record","outputs":[],"payable":false,"stateMutability":"nonpayable","type":"function"},{"constant":true,"inputs":[{"name":"patient","type":"address"},{"name":"doctor","type":"address"}],"name":"get_patient_doctor_review","outputs":[{"name":"","type":"string"}],"payable":false,"stateMutability":"view","type":"function"}];

function connect(){
    return new Promise(function(resolve, reject) {
        if (window.ethereum) {
            web3 = new Web3(window.ethereum);
            window.ethereum.request({method: 'eth_requestAccounts'}).then(function(accounts) {
                if (accounts && accounts.length) {
                    currentAccount = accounts[0].toLowerCase();
                    web3.eth.defaultAccount = currentAccount;
                }
                if (window.ethereum.chainId) {
                    currentChainId = normalizeChainId(window.ethereum.chainId);
                }
                window.ethereum.request({method: 'eth_chainId'}).then(function(chainId) {
                    currentChainId = normalizeChainId(chainId);
                    console.log('Connected chain id:', currentChainId);
                }).catch(function() {
                    return window.ethereum.request({method: 'net_version'}).then(function(networkId) {
                        currentChainId = networkId;
                        console.log('Connected network id fallback:', networkId);
                    });
                });
                window.ethereum.on('accountsChanged', function(accounts) {
                    if (accounts && accounts.length) {
                        currentAccount = accounts[0].toLowerCase();
                        web3.eth.defaultAccount = currentAccount;
                    } else {
                        currentAccount = null;
                    }
                });
                window.ethereum.on('chainChanged', function(chainId) {
                    currentChainId = normalizeChainId(chainId);
                    console.warn('Chain changed to', chainId, 'reloading page.');
                    window.location.reload();
                });
                setupContract().then(resolve);
            }).catch(function(error) {
                console.error('Ethereum request error', error);
                setupContract().then(resolve);
            });
        } else if (window.web3) {
            web3 = new Web3(window.web3.currentProvider);
            if (web3.eth.accounts && web3.eth.accounts[0]) {
                currentAccount = web3.eth.accounts[0].toLowerCase();
                web3.eth.defaultAccount = currentAccount;
            }
            setupContract().then(resolve);
        } else {
            web3 = new Web3(new Web3.providers.HttpProvider('http://127.0.0.1:8545'));
            setupContract().then(resolve);
        }
    });
}

function setupContract() {
    var AgentContract = web3.eth.contract(agentAbi);
    return new Promise(function(resolve) {
        if (typeof fetch !== 'function') {
            contractInstance = AgentContract.at(agentContractAddress);
            return resolve();
        }
        fetch('../build/contracts/Agent.json').then(function(response) {
            return response.json();
        }).then(function(data) {
            if (data && data.networks) {
                web3.version.getNetwork(function(err, networkId) {
                    if (!err) {
                        currentChainId = networkId;
                        if (data.networks[networkId] && data.networks[networkId].address) {
                            agentContractAddress = data.networks[networkId].address;
                        } else {
                            console.warn('No Agent contract address found for network id', networkId);
                        }
                    }
                    contractInstance = AgentContract.at(agentContractAddress);
                    console.log('Using contract address', agentContractAddress, 'on network', currentChainId);
                    resolve();
                });
            } else {
                contractInstance = AgentContract.at(agentContractAddress);
                console.warn('Contract artifact did not include networks; using hardcoded address');
                resolve();
            }
        }).catch(function(err) {
            console.error('Could not load contract artifact', err);
            contractInstance = AgentContract.at(agentContractAddress);
            resolve();
        });
    });
}

function normalizeChainId(chainId) {
    if (!chainId) return null;
    return typeof chainId === 'string' && chainId.indexOf('0x') === 0 ? parseInt(chainId, 16).toString() : chainId.toString();
}

function getAccount() {
    if (currentAccount) return currentAccount;
    if (web3 && web3.eth && web3.eth.defaultAccount) return web3.eth.defaultAccount.toLowerCase();
    if (web3 && web3.eth && web3.eth.accounts && web3.eth.accounts[0]) return web3.eth.accounts[0].toLowerCase();
    return null;
}

function getChainId() {
    return currentChainId || (window.ethereum && normalizeChainId(window.ethereum.chainId)) || null;
}
