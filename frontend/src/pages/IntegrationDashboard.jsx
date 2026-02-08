import React, { useState, useEffect } from 'react';
import IntegrationEventLog from '../components/IntegrationEventLog';
import {
  sendGithubEvent,
  sendJenkinsEvent,
  sendDockerEvent,
  sendCommitEvent,
  sendPullRequestEvent
} from '../api/integration';
import api from '../api/axios';
import { getAllIssues } from '../api/issues';

const eventTypeOptions = [
  { value: 'commit', label: 'Commit' },
  { value: 'pullRequest', label: 'Pull Request'},
  { value: 'github', label: 'GitHub' },
  { value: 'jenkins', label: 'Jenkins' },
  { value: 'docker', label: 'Docker' },
];

const IntegrationDashboard = () => {
  const [issueKey, setIssueKey] = useState('');
  const [sending, setSending] = useState(false);
  const [message, setMessage] = useState('');
  const [author, setAuthor] = useState('');
  const [eventType, setEventType] = useState('commit');
  const [result, setResult] = useState('');
  const [issues, setIssues] = useState([]);
  const [selectedIssue, setSelectedIssue] = useState('');

  useEffect(() => {
    // Fetch all issues for dropdown
    getAllIssues().then(res => {
      setIssues(res.data || []);
    }).catch(() => setIssues([]));
  }, []);

  const handleSend = async (e) => {
    e.preventDefault();
    setSending(true);
    setResult('');
    try {
      if (eventType === 'commit') {
        await sendCommitEvent(message, author, selectedIssue);
        setResult('Commit event sent!');
      } else if (eventType === 'pullRequest') {
        await sendPullRequestEvent(message, author, selectedIssue);
        setResult('Pull request event sent!');
      } else if (eventType === 'github') {
        await sendGithubEvent('pull_request', { title: message, author, issueKey: selectedIssue });
        setResult('GitHub event sent!');
      } else if (eventType === 'jenkins') {
        await sendJenkinsEvent({ name: message, result: 'FAILURE', log: 'Build failed log', issueKey: selectedIssue });
        setResult('Jenkins event sent!');
      } else if (eventType === 'docker') {
        await sendDockerEvent({ status: 'die', from: 'image', Actor: { Attribute: { Name: message, image: 'image' } }, issueKey: selectedIssue });
        setResult('Docker event sent!');
      }
    } catch (err) {
      setResult('Error sending event.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="integration-dashboard-container" style={{ maxWidth: 900, margin: '40px auto', background: '#fff', borderRadius: 16, boxShadow: '0 4px 24px rgba(0,0,0,0.08)', padding: 32 }}>
      <h2 style={{ fontSize: 32, fontWeight: 700, marginBottom: 24, letterSpacing: -1, color: '#1a237e', display: 'flex', alignItems: 'center', gap: 12 }}>
        <span style={{ fontSize: 36 }}></span> Integration Dashboard
      </h2>
      <form onSubmit={handleSend} style={{ display: 'flex', flexWrap: 'wrap', gap: 16, alignItems: 'center', marginBottom: 32, background: '#f5f7fa', borderRadius: 12, padding: 20, boxShadow: '0 2px 8px rgba(26,35,126,0.04)' }}>
        <div style={{ minWidth: 180 }}>
          <label style={{ fontWeight: 600, color: '#3949ab' }}>Event Type</label>
          <select value={eventType} onChange={e => setEventType(e.target.value)} style={{ width: '100%', padding: 8, borderRadius: 8, border: '1px solid #c5cae9', fontSize: 16, marginTop: 4 }}>
            {eventTypeOptions.map(opt => (
              <option key={opt.value} value={opt.value}>{opt.icon} {opt.label}</option>
            ))}
          </select>
        </div>
        <div style={{ flex: 1, minWidth: 200 }}>
          <label style={{ fontWeight: 600, color: '#3949ab' }}>Message/Title/Name</label>
          <input value={message} onChange={e => setMessage(e.target.value)} required placeholder="e.g. PROJ-101: Implement login feature" style={{ width: '100%', padding: 8, borderRadius: 8, border: '1px solid #c5cae9', fontSize: 16, marginTop: 4 }} />
        </div>
        <div style={{ minWidth: 180 }}>
          <label style={{ fontWeight: 600, color: '#3949ab' }}>Author</label>
          <input value={author} onChange={e => setAuthor(e.target.value)} required placeholder="e.g. jaichan" style={{ width: '100%', padding: 8, borderRadius: 8, border: '1px solid #c5cae9', fontSize: 16, marginTop: 4 }} />
        </div>
        <div style={{ minWidth: 220 }}>
          <label style={{ fontWeight: 600, color: '#3949ab' }}>Select Issue</label>
          <select value={selectedIssue} onChange={e => setSelectedIssue(e.target.value)} style={{ width: '100%', padding: 8, borderRadius: 8, border: '1px solid #c5cae9', fontSize: 16, marginTop: 4 }} required>
            <option value="">Select Issue</option>
            {issues.map(issue => (
              <option key={issue.id} value={issue.issueKey}>{issue.issueKey} - {issue.issueTitle}</option>
            ))}
          </select>
        </div>
        <button type="submit" disabled={sending} style={{ background: '#3949ab', color: '#fff', fontWeight: 700, border: 'none', borderRadius: 8, padding: '12px 28px', fontSize: 18, marginTop: 24, boxShadow: '0 2px 8px rgba(26,35,126,0.08)', cursor: sending ? 'not-allowed' : 'pointer', transition: 'background 0.2s' }}>
          {sending ? 'Sending...' : 'Send Event'}
        </button>
        {result && <span style={{ color: result.includes('Error') ? '#d32f2f' : '#388e3c', fontWeight: 600, marginLeft: 16 }}>{result}</span>}
      </form>
      <div style={{ marginBottom: 32, display: 'flex', alignItems: 'center', gap: 16 }}>
        <label style={{ fontWeight: 600, color: '#3949ab' }}>Filter by Issue Key:</label>
        <input value={issueKey} onChange={e => setIssueKey(e.target.value)} placeholder="e.g. PROJ-101" style={{ flex: 1, padding: 8, borderRadius: 8, border: '1px solid #c5cae9', fontSize: 16 }} />
      </div>
      <div style={{ background: '#f5f7fa', borderRadius: 12, padding: 24, boxShadow: '0 2px 8px rgba(26,35,126,0.04)' }}>
        <IntegrationEventLog issueKey={issueKey || undefined} />
      </div>
    </div>
  );
};

export default IntegrationDashboard;
