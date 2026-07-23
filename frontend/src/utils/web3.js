import { BrowserProvider, Contract } from 'ethers';

// Paste your deployed contract address here after deploying CertVault.sol
export const CONTRACT_ADDRESS = '0xYourDeployedContractAddressHere';

// Paste the ABI generated from compiling CertVault.sol (e.g. via Remix or Hardhat)
export const CONTRACT_ABI = [
  'function storeCertificate(string certificateId, string certHash) public',
  'function verifyCertificate(string certificateId, string certHash) public view returns (bool)',
  'function getCertificate(string certificateId) public view returns (string, address, uint256)'
];

// Connect to MetaMask and return a signer
export async function connectWallet() {
  if (!window.ethereum) {
    throw new Error('MetaMask is not installed');
  }
  const provider = new BrowserProvider(window.ethereum);
  await provider.send('eth_requestAccounts', []);
  const signer = await provider.getSigner();
  return signer;
}

// Store a certificate hash on-chain
export async function storeCertificateOnChain(certificateId, certHash) {
  const signer = await connectWallet();
  const contract = new Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer);
  const tx = await contract.storeCertificate(certificateId, certHash);
  await tx.wait();
  return tx.hash;
}

// Verify a certificate hash against on-chain record (read-only, no wallet popup needed)
export async function verifyCertificateOnChain(certificateId, certHash) {
  if (!window.ethereum) throw new Error('MetaMask is not installed');
  const provider = new BrowserProvider(window.ethereum);
  const contract = new Contract(CONTRACT_ADDRESS, CONTRACT_ABI, provider);
  return await contract.verifyCertificate(certificateId, certHash);
}
