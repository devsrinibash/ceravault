import { useState } from 'react';
import api from '../utils/api';

export default function Verify() {
  const [certId, setCertId] = useState('');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const handleCheck = async (e) => {
    e.preventDefault();
    setError('');
    setResult(null);
    try {
      const res = await api.get(`/certificates/verify/${certId}`);
      setResult(res.data);
    } catch (err) {
      setError('Certificate not found');
    }
  };

  return (
    <div className="verify-container">
      <h2>Verify a Certificate</h2>
      <form onSubmit={handleCheck}>
        <input
          placeholder="Enter certificate ID"
          value={certId}
          onChange={(e) => setCertId(e.target.value)}
          required
        />
        <button type="submit">Check</button>
      </form>

      {error && <p className="error">{error}</p>}

      {result && (
        <div className={`verify-result ${result.verified ? 'valid' : 'invalid'}`}>
          <p>{result.verified ? 'Verified ✅' : 'Not verified on-chain ❌'}</p>
          <p>Title: {result.title}</p>
          <p>Issuer: {result.issuer}</p>
          <p>Date: {new Date(result.dateIssued).toLocaleDateString()}</p>
          {result.txHash && <p>Transaction: {result.txHash}</p>}
        </div>
      )}
    </div>
  );
}
