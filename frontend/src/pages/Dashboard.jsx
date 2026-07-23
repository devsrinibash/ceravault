import { useEffect, useState } from 'react';
import api from '../utils/api';
import { storeCertificateOnChain } from '../utils/web3';

export default function Dashboard() {
  const [certificates, setCertificates] = useState([]);
  const [form, setForm] = useState({ title: '', issuer: '', dateIssued: '', fileUrl: '' });
  const [statusMsg, setStatusMsg] = useState('');

  const fetchCertificates = async () => {
    const res = await api.get('/certificates');
    setCertificates(res.data);
  };

  useEffect(() => {
    fetchCertificates();
  }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleAdd = async (e) => {
    e.preventDefault();
    await api.post('/certificates', form);
    setForm({ title: '', issuer: '', dateIssued: '', fileUrl: '' });
    fetchCertificates();
  };

  const handleDelete = async (id) => {
    await api.delete(`/certificates/${id}`);
    fetchCertificates();
  };

  const handleVerifyOnChain = async (cert) => {
    try {
      setStatusMsg('Confirm the transaction in MetaMask...');
      const txHash = await storeCertificateOnChain(cert._id, cert.hash);
      await api.patch(`/certificates/${cert._id}/onchain`, { txHash });
      setStatusMsg('Certificate verified on-chain!');
      fetchCertificates();
    } catch (err) {
      setStatusMsg(err.message || 'Failed to verify on-chain');
    }
  };

  return (
    <div className="dashboard">
      <h2>Your Certificates</h2>

      <form onSubmit={handleAdd} className="cert-form">
        <input name="title" placeholder="Certificate title" value={form.title} onChange={handleChange} required />
        <input name="issuer" placeholder="Issued by" value={form.issuer} onChange={handleChange} required />
        <input name="dateIssued" type="date" value={form.dateIssued} onChange={handleChange} required />
        <input name="fileUrl" placeholder="File URL (optional)" value={form.fileUrl} onChange={handleChange} />
        <button type="submit">Add Certificate</button>
      </form>

      {statusMsg && <p className="status">{statusMsg}</p>}

      <div className="cert-list">
        {certificates.map((cert) => (
          <div key={cert._id} className="cert-card">
            <h3>{cert.title}</h3>
            <p>Issuer: {cert.issuer}</p>
            <p>Date: {new Date(cert.dateIssued).toLocaleDateString()}</p>
            <p>Status: {cert.onChain ? 'Verified on-chain' : 'Not verified'}</p>
            <div className="cert-actions">
              {!cert.onChain && (
                <button onClick={() => handleVerifyOnChain(cert)}>Verify on-chain</button>
              )}
              <button onClick={() => handleDelete(cert._id)}>Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
