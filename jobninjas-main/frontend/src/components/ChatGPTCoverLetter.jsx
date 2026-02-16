import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Input } from './ui/input';
import { Label } from './ui/label';
import {
    MessageSquare,
    Loader2,
    Copy,
    Check,
    Send,
    RefreshCw,
    FileText,
    Download,
    Sparkles,
    Mail,
    Briefcase,
    Building2
} from 'lucide-react';
import { API_URL } from '../config/api';
import SideMenu from './SideMenu';
import Header from './Header';
import SubscriptionWall from './SubscriptionWall';
import { useAuth } from '../contexts/AuthContext';
import './ChatGPTCoverLetter.css';

const JOB_TYPES = ['Full-time', 'Part-time', 'Contract', 'Remote', 'Hybrid', 'Internship', 'Freelance'];

const ChatGPTCoverLetter = () => {
    const navigate = useNavigate();
    const { user } = useAuth();
    const [sideMenuOpen, setSideMenuOpen] = useState(false);

    // Job context - used to tailor the cover letter
    const [jobTitle, setJobTitle] = useState('');
    const [company, setCompany] = useState('');
    const [jobType, setJobType] = useState('');
    const [userProfile, setUserProfile] = useState(null);

    const [messages, setMessages] = useState([
        {
            role: 'assistant',
            content: "Hi! I'm your AI Cover Letter Assistant. I'll help you craft a professional cover letter tailored to your skills and the job. Tell me about the position, or fill in the Job Title and Company above for a more targeted letter."
        }
    ]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [generatedLetter, setGeneratedLetter] = useState('');
    const [copied, setCopied] = useState(false);

    // Fetch user profile (skills, target role) on mount
    useEffect(() => {
        const fetchProfile = async () => {
            const token = localStorage.getItem('auth_token');
            if (!token) return;
            try {
                const res = await fetch(`${API_URL}/api/user/profile`, {
                    headers: { 'token': token }
                });
                if (res.ok) {
                    const data = await res.json();
                    if (data.success && data.profile) {
                        setUserProfile(data.profile);
                    }
                }
            } catch (e) {
                console.error('Failed to fetch profile:', e);
            }
        };
        fetchProfile();
    }, []);

    const sendMessage = async () => {
        if (!input.trim() || isLoading) return;

        const userMessage = { role: 'user', content: input };
        setMessages(prev => [...prev, userMessage]);
        setInput('');
        setIsLoading(true);

        try {
            const conversationContext = messages.map(m => `${m.role}: ${m.content}`).join('\n');

            // Build user context from profile
            const skillsText = userProfile?.skills?.primary || userProfile?.skills || '';
            const targetRole = userProfile?.preferences?.desired_titles || userProfile?.targetRole || '';
            const userName = user?.name || userProfile?.person?.fullName || userProfile?.fullName || '';

            const contextBlock = [
                jobTitle && `Job Title: ${jobTitle}`,
                company && `Company: ${company}`,
                jobType && `Job Type: ${jobType}`,
                skillsText && `Candidate's skills: ${typeof skillsText === 'string' ? skillsText : JSON.stringify(skillsText)}`,
                targetRole && `Target/Desired role: ${targetRole}`,
                userName && `Candidate name: ${userName}`
            ].filter(Boolean).join('\n');

            const prompt = `You are an expert professional cover letter writer. Create a polished, tailored cover letter.

IMPORTANT - TAILOR THE LETTER:
- Adapt the letter to the JOB TYPE (${jobType || 'unspecified'}) and JOB TITLE
- Highlight and weave in the candidate's SKILLS that match the role
- Use a formal, professional tone suitable for corporate/industry applications
- No casual language, slang, or placeholders

CONTEXT PROVIDED:
${contextBlock || 'No additional context - use conversation only.'}

Previous conversation:
${conversationContext}

User's latest message: ${input}

RULES:
- If enough info (job title, company, skills/experience) is given, generate a complete professional cover letter
- Otherwise, ask 1-2 clarifying questions
- When generating: 3-4 paragraphs, specific to the role, mention relevant skills
- Start with "Dear Hiring Manager" or "Dear [Company] Hiring Team"
- End with "Sincerely," or "Best regards," followed by the candidate's name
- Be concise, impactful, and professional throughout`;

            const token = localStorage.getItem('auth_token');
            const response = await fetch(`${API_URL}/api/ai/generate`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'token': token
                },
                body: JSON.stringify({ prompt, max_tokens: 1500 })
            });

            if (!response.ok) {
                throw new Error('Failed to get response');
            }

            const data = await response.json();
            const assistantMessage = { role: 'assistant', content: data.response };
            setMessages(prev => [...prev, assistantMessage]);

            // Check if response contains letter content
            if (data.response.includes('Dear') || data.response.includes('Hiring Manager') || data.response.includes('Sincerely')) {
                setGeneratedLetter(data.response);
            }

        } catch (err) {
            setMessages(prev => [...prev, {
                role: 'assistant',
                content: "I apologize, but I'm having trouble processing your request. Please try again with more details about the position."
            }]);
        } finally {
            setIsLoading(false);
        }
    };

    const handleKeyPress = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    };

    const copyLetter = () => {
        navigator.clipboard.writeText(generatedLetter);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const startOver = () => {
        setMessages([{
            role: 'assistant',
            content: "Hi! I'm your AI Cover Letter Assistant. I'll help you craft a professional cover letter tailored to your skills and the job. Tell me about the position, or use the Job Details above."
        }]);
        setGeneratedLetter('');
    };

    return (
        <SubscriptionWall>
            <div className="coverletter-chat-page">
                <SideMenu isOpen={sideMenuOpen} onClose={() => setSideMenuOpen(false)} />
                <Header onMenuClick={() => setSideMenuOpen(true)} />

                <div className="coverletter-container">
                    <div className="coverletter-hero">
                        <div className="hero-badge coverletter-badge">
                            <Mail className="w-5 h-5" />
                            <span>ChatGPT Cover Letter</span>
                        </div>
                        <h1>Write Your Cover Letter with <span className="text-gradient-cover">AI Assistance</span></h1>
                        <p>Have a conversation with AI to craft the perfect cover letter for your dream job</p>
                    </div>

                    {/* Job context form - helps tailor the cover letter */}
                    <div className="coverletter-job-context">
                        <h3 className="context-title">Job Details (helps tailor your cover letter)</h3>
                        <div className="context-fields">
                            <div className="context-field">
                                <Label htmlFor="job-title"><Briefcase className="w-4 h-4" /> Job Title</Label>
                                <Input
                                    id="job-title"
                                    placeholder="e.g. Software Engineer, Product Manager"
                                    value={jobTitle}
                                    onChange={(e) => setJobTitle(e.target.value)}
                                />
                            </div>
                            <div className="context-field">
                                <Label htmlFor="company"><Building2 className="w-4 h-4" /> Company</Label>
                                <Input
                                    id="company"
                                    placeholder="e.g. Google, Acme Corp"
                                    value={company}
                                    onChange={(e) => setCompany(e.target.value)}
                                />
                            </div>
                            <div className="context-field">
                                <Label htmlFor="job-type">Job Type</Label>
                                <select
                                    id="job-type"
                                    value={jobType}
                                    onChange={(e) => setJobType(e.target.value)}
                                    className="job-type-select"
                                >
                                    <option value="">Select job type</option>
                                    {JOB_TYPES.map(t => (
                                        <option key={t} value={t}>{t}</option>
                                    ))}
                                </select>
                            </div>
                        </div>
                    </div>

                    <div className="chat-layout">
                        <Card className="chat-card">
                            <div className="chat-messages">
                                {messages.map((message, index) => (
                                    <div key={index} className={`message ${message.role}`}>
                                        <div className="message-avatar">
                                            {message.role === 'assistant' ? (
                                                <Sparkles className="w-5 h-5" />
                                            ) : (
                                                <span>You</span>
                                            )}
                                        </div>
                                        <div className="message-content">
                                            <pre>{message.content}</pre>
                                        </div>
                                    </div>
                                ))}
                                {isLoading && (
                                    <div className="message assistant">
                                        <div className="message-avatar">
                                            <Sparkles className="w-5 h-5" />
                                        </div>
                                        <div className="message-content typing">
                                            <Loader2 className="w-4 h-4 animate-spin" />
                                            <span>Writing...</span>
                                        </div>
                                    </div>
                                )}
                            </div>

                            <div className="chat-input-area">
                                <textarea
                                    placeholder="Tell me about the job and why you're a great fit..."
                                    value={input}
                                    onChange={(e) => setInput(e.target.value)}
                                    onKeyPress={handleKeyPress}
                                    rows={2}
                                />
                                <Button
                                    className="send-btn"
                                    onClick={sendMessage}
                                    disabled={!input.trim() || isLoading}
                                >
                                    <Send className="w-5 h-5" />
                                </Button>
                            </div>

                            <div className="chat-actions">
                                <Button variant="ghost" size="sm" onClick={startOver}>
                                    <RefreshCw className="w-4 h-4" />
                                    Start Over
                                </Button>
                            </div>
                        </Card>

                        {generatedLetter && (
                            <Card className="letter-preview-card">
                                <div className="preview-header">
                                    <h3><FileText className="w-5 h-5" /> Generated Cover Letter</h3>
                                    <Button variant="outline" size="sm" onClick={copyLetter}>
                                        {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                                        {copied ? 'Copied!' : 'Copy'}
                                    </Button>
                                </div>
                                <div className="preview-content">
                                    <pre>{generatedLetter}</pre>
                                </div>
                                <Button className="download-btn">
                                    <Download className="w-4 h-4" />
                                    Download as DOCX
                                </Button>
                            </Card>
                        )}
                    </div>

                    {/* Sample Prompts */}
                    <div className="prompts-section">
                        <h3>Try These Prompts</h3>
                        <div className="prompts-grid">
                            <button
                                className="prompt-chip"
                                onClick={() => {
                                    setJobTitle('Software Engineer');
                                    setCompany('Google');
                                    setJobType('Full-time');
                                    setInput("I'm applying for a Software Engineer position. I have 3 years of experience with Python and machine learning.");
                                }}
                            >
                                Software Engineer at Google
                            </button>
                            <button
                                className="prompt-chip"
                                onClick={() => {
                                    setJobTitle('Product Manager');
                                    setCompany('');
                                    setJobType('Remote');
                                    setInput("Help me write a cover letter for a Product Manager role at a startup. I have MBA and 5 years of product experience.");
                                }}
                            >
                                Product Manager (Remote)
                            </button>
                            <button
                                className="prompt-chip"
                                onClick={() => {
                                    setJobTitle('Data Analyst');
                                    setCompany('');
                                    setJobType('Full-time');
                                    setInput("I'm a recent graduate applying for my first Data Analyst job. I studied statistics and know SQL and Python.");
                                }}
                            >
                                Recent graduate for Data Analyst
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </SubscriptionWall>
    );
};

export default ChatGPTCoverLetter;
