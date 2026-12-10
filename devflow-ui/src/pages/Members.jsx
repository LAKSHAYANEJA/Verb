import { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from '../api/axios';
import Navbar from "../components/Navbar";
import toast from "react-hot-toast";
import { usePageTitle } from "../hooks/usePageTitle";

export default function Members() {
  usePageTitle('Project Members');
  const { id } = useParams();
  const navigate = useNavigate();

  const [project, setProject] = useState(null);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState('');
  const [inviting, setInviting] = useState(false);

  const loadMembersData = useCallback(() => Promise.allSettled([
    api.get(`/api/v1/projects/${id}`),
    api.get(`/api/v1/projects/${id}/members`),
  ]), [id]);

  useEffect(() => {
    let cancelled = false;
    loadMembersData()
      .then(([projectRes, memberRes]) => {
        if (cancelled) return;
        if (projectRes.status === 'fulfilled') setProject(projectRes.value.data);
        if (memberRes.status === 'fulfilled') {
          setMembers(memberRes.value.data || []);
        } else {
          toast.error('Failed to load project members');
        }
      })
      .catch(() => {
        if (!cancelled) toast.error('Failed to load project members');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [loadMembersData]);

  const inviteMember = async (e) => {
    e.preventDefault();
    setInviting(true);
    try {
      const res = await api.post(`/api/v1/projects/${id}/members`, { email });
      setMembers(prev => [...prev, res.data]);
      setEmail('');
      toast.success('Member invited successfully!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to invite member');
    } finally {
      setInviting(false);
    }
  };

  const removeMember = async (userId, name) => {
    if (!confirm(`Remove ${name} from this project?`)) return;
    try {
      await api.delete(`/api/v1/projects/${id}/members/${userId}`);
      setMembers(prev => prev.filter(m => m.userId !== userId));
      toast.success('Member removed');
    } catch {
      toast.error('Failed to remove member');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[var(--bg)] flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <div className="w-8 h-8 border-2 border-[#5B5CE6] border-t-transparent rounded-full animate-spin" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      <Navbar />
      <div className="max-w-2xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="flex items-center gap-3 mb-8 pb-4 border-b border-[var(--border)]">
          <button
            onClick={() => navigate(`/projects/${id}/board`)}
            className="w-8 h-8 rounded-full border-[1.5px] border-[var(--border)] hover:border-[#5B5CE6] flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text)] transition-colors"
            title="Back to Board"
          >
            ←
          </button>
          <div>
            <h1 className="text-xl font-bold uppercase tracking-tight text-[var(--text)]">
              Project Members
            </h1>
            <p className="text-xs font-mono text-[var(--text-secondary)]">{project?.name}</p>
          </div>
        </div>

        {/* Invite Form */}
        <div className="verb-card p-5 mb-6">
          <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)] mb-3">
            Invite Team Member
          </h2>
          <form onSubmit={inviteMember} className="flex gap-2.5">
            <input
              type="email"
              placeholder="developer@company.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="flex-1 px-4 py-2 text-xs bg-[var(--bg)] border-[1.5px] border-[var(--border)] rounded-full text-[var(--text)] focus:outline-none focus:border-[#5B5CE6]"
              required
            />
            <button
              type="submit"
              disabled={inviting}
              className="px-5 py-2 bg-[#E2F474] hover:bg-[#d6ec58] disabled:opacity-60 text-[#121213] text-xs font-bold uppercase tracking-wider rounded-full transition-colors"
            >
              {inviting ? 'Inviting...' : 'Invite →'}
            </button>
          </form>
        </div>

        {/* Member List */}
        <div className="verb-card overflow-hidden">
          <div className="px-5 py-3.5 border-b border-[var(--border)] flex justify-between items-center bg-[#121213] text-white">
            <span className="text-xs font-mono font-bold uppercase tracking-wider">Active Members</span>
            <span className="px-2.5 py-0.5 rounded-full bg-[#5B5CE6] text-white font-mono text-[10px] font-bold">
              {members.length}
            </span>
          </div>

          <div className="divide-y divide-[var(--border)]">
            {members.map((member) => (
              <div key={member.userId} className="flex items-center justify-between px-5 py-3.5">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-[#5B5CE6] flex items-center justify-center text-white text-xs font-bold">
                    {member.name?.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="text-xs font-bold text-[var(--text)]">{member.name}</p>
                    <p className="text-[11px] font-mono text-[var(--text-secondary)]">{member.email}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase ${
                      member.role === 'OWNER'
                        ? 'bg-[#E2F474] text-[#121213]'
                        : 'bg-[#F49AC1]/20 border border-[#F49AC1] text-[#9D2E62] dark:text-[#F49AC1]'
                    }`}
                  >
                    {member.role}
                  </span>
                  {member.role !== 'OWNER' && (
                    <button
                      onClick={() => removeMember(member.userId, member.name)}
                      className="text-xs text-[var(--text-secondary)] hover:text-[#F49AC1] p-1 font-mono"
                      title="Remove"
                    >
                      ✕
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
