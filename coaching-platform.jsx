import { useState, useRef } from "react";

const VIEWS = { CLIENT: "client", COACH: "coach" };
const TOTAL_BUNDLE = 5;

// Mock bundle lessons state — in production this comes from the DB
const makeBundleLessons = () => Array.from({ length: TOTAL_BUNDLE }, (_, i) => ({
  lessonNum: i + 1,
  status: i === 0 ? "awaiting_review" : i === 1 ? "responded" : "locked",
  clientVideoName: i === 0 ? "swing_lesson1.mp4" : i === 1 ? "swing_lesson2.mp4" : null,
  instructorNotes: i === 1 ? "Good progress on your stance. Your right elbow is drifting too far from your body at the top of the backswing. Try the 'elbow pocket' drill — keep it tucked through the entire swing. See the timestamps in the video for reference." : null,
  submittedAt: i === 0 ? "2 hours ago" : i === 1 ? "3 days ago" : null,
  respondedAt: i === 1 ? "1 day ago" : null,
}));

const mockSessions = [
  {
    id: 1,
    client: "Jordan M.",
    avatar: "JM",
    avatarColor: "#A8C8A0",
    packageType: "bundle",
    bundleProgress: 2, // lessons completed
    currentLesson: 3,
    uploaded: "2 hours ago",
    amount: "$460",
    clientDesc: "My weight shift is happening too early and I'm losing lag. Slicing to the right on anything over a 7-iron.",
    clientVideoName: "swing_lesson3_jordan.mp4",
    lessons: [
      { lessonNum: 1, status: "responded", clientVideoName: "swing_lesson1.mp4", instructorNotes: "Great start. Focus on grip pressure — you're gripping too tight.", submittedAt: "2 weeks ago", respondedAt: "13 days ago" },
      { lessonNum: 2, status: "responded", clientVideoName: "swing_lesson2.mp4", instructorNotes: "Grip is improving. Now let's work on your takeaway.", submittedAt: "1 week ago", respondedAt: "5 days ago" },
      { lessonNum: 3, status: "awaiting_review", clientVideoName: "swing_lesson3_jordan.mp4", instructorNotes: null, submittedAt: "2 hours ago", respondedAt: null },
      { lessonNum: 4, status: "locked" },
      { lessonNum: 5, status: "locked" },
    ],
  },
  {
    id: 2,
    client: "Mike T.",
    avatar: "MT",
    avatarColor: "#7AB89A",
    packageType: "single",
    currentLesson: 1,
    uploaded: "5 hours ago",
    amount: "$115",
    clientDesc: "Struggling with consistency off the tee. Ball flight is all over the place.",
    clientVideoName: "tee_shot_mike.mp4",
    lessons: [
      { lessonNum: 1, status: "awaiting_review", clientVideoName: "tee_shot_mike.mp4", instructorNotes: null, submittedAt: "5 hours ago", respondedAt: null },
    ],
  },
];

export default function CoachingPlatform() {
  const [view, setView] = useState(VIEWS.CLIENT);
  const [clientStep, setClientStep] = useState("upload"); // upload | waiting | bundle_dashboard | review_lesson | feedback_sent
  const [coachStep, setCoachStep] = useState("inbox");
  const [selectedSession, setSelectedSession] = useState(null);
  const [selectedLesson, setSelectedLesson] = useState(null);
  const [clientVideo, setClientVideo] = useState(null);
  const [videoFront, setVideoFront] = useState(null);
  const [videoBack, setVideoBack] = useState(null);
  const [videoBehind, setVideoBehind] = useState(null);
  const [clubUsed, setClubUsed] = useState("");
  const [clientDesc, setClientDesc] = useState("");
  const [coachVideo, setCoachVideo] = useState(null);
  const [coachNote, setCoachNote] = useState("");
  const [feedbackText, setFeedbackText] = useState("");
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [paymentDone, setPaymentDone] = useState(false);
  const [selectedPackage, setSelectedPackage] = useState("single");
  const [moeNormanExp, setMoeNormanExp] = useState("");
  const [moeLessons, setMoeLessons] = useState("");
  const [handicap, setHandicap] = useState("");
  const [howMuchPlay, setHowMuchPlay] = useState("");
  const [yearsPlayed, setYearsPlayed] = useState("");
  const [clientName, setClientName] = useState("");
  const [clientEmail, setClientEmail] = useState("");
  const [clientPhone, setClientPhone] = useState("");
  const [coachAuthed, setCoachAuthed] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  // Bundle client state (demo)
  const [bundleLessons, setBundleLessons] = useState(makeBundleLessons());
  const [activeBundleLesson, setActiveBundleLesson] = useState(null);
  const clientFileRef = useRef();
  const frontFileRef = useRef();
  const backFileRef = useRef();
  const behindFileRef = useRef();
  const coachFileRef = useRef();

  const COACH_EMAIL = "hnaw@pipelinegolf.com";
  const COACH_PASSWORD = "golf2024";

  const handleCoachLogin = () => {
    if (loginEmail.trim().toLowerCase() === COACH_EMAIL && loginPassword === COACH_PASSWORD) {
      setCoachAuthed(true); setShowLoginModal(false); setLoginError("");
      setView(VIEWS.COACH); setCoachStep("inbox"); setSelectedSession(null);
    } else { setLoginError("Invalid email or password."); }
  };

  const handleCoachLogout = () => { setCoachAuthed(false); setView(VIEWS.CLIENT); setLoginEmail(""); setLoginPassword(""); };
  const handleClientVideoUpload = (e) => { const f = e.target.files?.[0]; if (f) setClientVideo(f); };
  const handleCoachVideoUpload = (e) => { const f = e.target.files?.[0]; if (f) setCoachVideo(f); };

  const coachName = "Instructor Alex Rivera";
  const G = "#046b34";
  const CREAM = "#E8DBAE";

  const statusColor = (s) => s === "responded" ? G : s === "awaiting_review" ? "#C47D1A" : "#B8B0A0";
  const statusLabel = (s) => s === "responded" ? "Feedback Ready" : s === "awaiting_review" ? "In Review" : s === "feedback_given" ? "Complete" : "Locked";

  const completedLessons = bundleLessons.filter(l => l.status === "responded" || l.status === "feedback_given").length;
  const nextLesson = bundleLessons.find(l => l.status === "locked");
  const currentLesson = bundleLessons.find(l => l.status === "awaiting_review");

  return (
    <div style={{ fontFamily: "'Barlow Condensed','Arial Narrow',sans-serif", minHeight: "100vh", background: "#F5F0E8", color: "#1A1008" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Barlow+Condensed:ital,wght@0,400;0,600;0,700;0,800;1,600;1,700&family=Barlow:wght@400;500;600&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        ::-webkit-scrollbar { width: 4px; } ::-webkit-scrollbar-track { background: #EDE8DC; } ::-webkit-scrollbar-thumb { background: #A0998A; border-radius: 2px; }
        h1, h2, h3 { font-family: 'Barlow Condensed', sans-serif; font-weight: 800; letter-spacing: -0.5px; text-transform: uppercase; }
        em { font-style: italic; font-weight: 700; }
        .sans { font-family: 'Barlow', sans-serif; }
        .btn-primary { background: ${G}; color: ${CREAM}; border: none; padding: 12px 28px; font-family: 'Barlow Condensed',sans-serif; font-weight: 700; font-size: 15px; letter-spacing: 1.5px; text-transform: uppercase; cursor: pointer; transition: all .2s; }
        .btn-primary:hover { background: #057d3d; transform: translateY(-1px); }
        .btn-secondary { background: transparent; color: ${G}; border: 2px solid ${G}; padding: 11px 26px; font-family: 'Barlow Condensed',sans-serif; font-weight: 700; font-size: 15px; letter-spacing: 1.5px; text-transform: uppercase; cursor: pointer; transition: all .2s; }
        .btn-secondary:hover { background: rgba(4,107,52,.1); }
        .btn-ghost { background: transparent; color: #4A4238; border: 1.5px solid #B8B0A0; padding: 10px 22px; font-family: 'Barlow Condensed',sans-serif; font-weight: 600; font-size: 14px; letter-spacing: 1px; text-transform: uppercase; cursor: pointer; transition: all .2s; }
        .btn-ghost:hover { border-color: #7A7268; color: #2E2820; }
        .upload-zone { border: 1.5px dashed #B8B0A0; padding: 40px 24px; text-align: center; cursor: pointer; transition: all .25s; background: rgba(255,255,255,.02); }
        .upload-zone:hover, .upload-zone.has-file { border-color: ${G}; background: rgba(4,107,52,.06); }
        .textarea { background: #EDE8DC; border: 1.5px solid #C8C0AD; color: #1A1008; padding: 14px 16px; font-family: 'Barlow',sans-serif; font-size: 14px; line-height: 1.6; width: 100%; resize: vertical; outline: none; transition: border .2s; min-height: 110px; }
        .textarea:focus { border-color: ${G}; }
        .textarea::placeholder { color: #7A7268; }
        .card { background: #fff; border: 1px solid #D0C9B8; padding: 28px; }
        .tag { display: inline-block; font-family: 'Barlow Condensed',sans-serif; font-size: 12px; font-weight: 700; letter-spacing: 2px; text-transform: uppercase; padding: 4px 10px; }
        .tag-gold { background: rgba(4,107,52,.15); color: ${G}; }
        .tag-green { background: rgba(4,107,52,.12); color: ${G}; }
        .tag-blue { background: rgba(45,122,79,.12); color: #2D7A4F; }
        .tag-amber { background: rgba(196,125,26,.12); color: #C47D1A; }
        .divider { height: 1px; background: #D6CFBE; margin: 24px 0; }
        .star { font-size: 28px; cursor: pointer; transition: transform .15s; display: inline-block; }
        .star:hover { transform: scale(1.2); }
        input[type=file] { display: none; }
        .progress-dot { width: 8px; height: 8px; border-radius: 50%; display: inline-block; transition: all .3s; }
        .pulse { animation: pulse 2s infinite; }
        @keyframes pulse { 0%,100%{opacity:1;}50%{opacity:.4;} }
        .slide-in { animation: slideIn .35s ease; }
        @keyframes slideIn { from{opacity:0;transform:translateY(12px);}to{opacity:1;transform:translateY(0);} }
        .session-row { border: 1px solid #D0C9B8; padding: 20px 24px; cursor: pointer; transition: all .2s; background: #fff; }
        .session-row:hover { border-color: ${G}; background: rgba(4,107,52,.04); }
        .lesson-row { border: 1px solid #D0C9B8; padding: 18px 20px; transition: all .2s; background: #fff; display: flex; align-items: center; gap: 16px; }
        .lesson-row.clickable { cursor: pointer; }
        .lesson-row.clickable:hover { border-color: ${G}; background: rgba(4,107,52,.03); }
        .lesson-row.locked { opacity: .5; cursor: not-allowed; }
        .avatar { width: 40px; height: 40px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-family: 'Barlow',sans-serif; font-size: 13px; font-weight: 600; color: #F5F0E8; flex-shrink: 0; }
        .lesson-num { width: 36px; height: 36px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-family: 'Barlow Condensed',sans-serif; font-weight: 800; font-size: 15px; flex-shrink: 0; }
      `}</style>

      {/* Login Modal */}
      {showLoginModal && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(26,16,8,.6)", zIndex: 100, display: "flex", alignItems: "center", justifyContent: "center", backdropFilter: "blur(4px)" }}>
          <div style={{ background: "#F5F0E8", border: "1px solid #D0C9B8", padding: 40, width: "100%", maxWidth: 400 }} className="slide-in">
            <h2 style={{ fontSize: 28, marginBottom: 4 }}>Instructor Login</h2>
            <p className="sans" style={{ color: "#6B6358", fontSize: 14, marginBottom: 28 }}>Restricted access — instructors only.</p>
            <div style={{ display: "flex", flexDirection: "column", gap: 14, marginBottom: 20 }}>
              <div>
                <label className="sans" style={{ fontSize: 12, color: "#6B6358", display: "block", marginBottom: 6 }}>Email</label>
                <input className="textarea" type="email" style={{ minHeight: "unset", padding: "12px 14px" }} placeholder="hnaw@pipelinegolf.com" value={loginEmail} onChange={e => { setLoginEmail(e.target.value); setLoginError(""); }} onKeyDown={e => e.key === "Enter" && handleCoachLogin()} />
              </div>
              <div>
                <label className="sans" style={{ fontSize: 12, color: "#6B6358", display: "block", marginBottom: 6 }}>Password</label>
                <input className="textarea" type="password" style={{ minHeight: "unset", padding: "12px 14px" }} placeholder="••••••••" value={loginPassword} onChange={e => { setLoginPassword(e.target.value); setLoginError(""); }} onKeyDown={e => e.key === "Enter" && handleCoachLogin()} />
              </div>
              {loginError && <p className="sans" style={{ color: "#B84040", fontSize: 13 }}>⚠ {loginError}</p>}
            </div>
            <div style={{ display: "flex", gap: 10 }}>
              <button className="btn-primary" style={{ flex: 1, padding: 13 }} onClick={handleCoachLogin}>Sign In →</button>
              <button className="btn-ghost" style={{ padding: "13px 18px" }} onClick={() => { setShowLoginModal(false); setLoginError(""); setLoginEmail(""); setLoginPassword(""); }}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <header style={{ borderBottom: "1px solid #D6CFBE", padding: "0 40px", display: "flex", alignItems: "center", justifyContent: "space-between", height: 64, position: "sticky", top: 0, background: "#F5F0E8", zIndex: 10 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer" }} onClick={() => { setClientStep("upload"); setView(VIEWS.CLIENT); }}>
          <span style={{ fontSize: 22, letterSpacing: 1, fontFamily: "'Barlow Condensed',sans-serif", fontWeight: 800, textTransform: "uppercase" }}>FORM</span>
          <span style={{ color: G, fontSize: 20 }}>·</span>
          <span style={{ color: G, fontStyle: "italic", fontSize: 20 }}>Studio</span>
        </div>
        <div className="sans" style={{ display: "flex", gap: 4, alignItems: "center" }}>
          {coachAuthed ? (
            <>
              <span className="sans" style={{ fontSize: 13, color: "#6B6358", marginRight: 8 }}>Instructor Dashboard</span>
              <button className="btn-ghost" style={{ padding: "8px 16px", fontSize: 12 }} onClick={handleCoachLogout}>Sign Out</button>
            </>
          ) : (
            <button className="btn-ghost" style={{ padding: "8px 20px", fontSize: 13 }} onClick={() => setShowLoginModal(true)}>Instructor Login</button>
          )}
        </div>
      </header>

      <main style={{ maxWidth: 720, margin: "0 auto", padding: "48px 24px" }}>

        {/* ─── CLIENT FLOW ─── */}
        {view === VIEWS.CLIENT && (
          <div className="slide-in">

            {/* STEP: UPLOAD */}
            {clientStep === "upload" && (
              <>
                <div style={{ marginBottom: 40 }}>
                  <span className="tag tag-gold" style={{ marginBottom: 14, display: "block" }}>New Session</span>
                  <h1 style={{ fontSize: 38, lineHeight: 1.15, marginBottom: 10 }}>Submit your<br /><em>golf swing</em></h1>
                  <p className="sans" style={{ color: "#4A4238", fontSize: 15, lineHeight: 1.6 }}>Upload 3 videos of your golf swing — front, back, and behind views — all with the same club.</p>
                </div>

                {/* 1 — Details */}
                <div className="card" style={{ marginBottom: 24 }}>
                  <p className="sans" style={{ fontSize: 12, fontWeight: 600, letterSpacing: 1, textTransform: "uppercase", color: "#4A4238", marginBottom: 16 }}>1 — Your Details</p>
                  <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                    <div>
                      <label className="sans" style={{ fontSize: 12, color: "#6B6358", display: "block", marginBottom: 6 }}>Full Name</label>
                      <input className="textarea" style={{ minHeight: "unset", padding: "12px 14px" }} placeholder="e.g. Jordan Mitchell" value={clientName} onChange={e => setClientName(e.target.value)} />
                    </div>
                    <div>
                      <label className="sans" style={{ fontSize: 12, color: "#6B6358", display: "block", marginBottom: 6 }}>Email Address</label>
                      <input className="textarea" type="email" style={{ minHeight: "unset", padding: "12px 14px" }} placeholder="e.g. jordan@email.com" value={clientEmail} onChange={e => setClientEmail(e.target.value)} />
                    </div>
                    <div>
                      <label className="sans" style={{ fontSize: 12, color: "#6B6358", display: "block", marginBottom: 6 }}>Phone <span style={{ color: "#A0998A" }}>(Optional)</span></label>
                      <input className="textarea" type="tel" style={{ minHeight: "unset", padding: "12px 14px" }} placeholder="e.g. +1 555 000 0000" value={clientPhone} onChange={e => setClientPhone(e.target.value)} />
                    </div>
                  </div>
                </div>

                {/* 2 — Videos */}
                <div className="card" style={{ marginBottom: 24 }}>
                  <p className="sans" style={{ fontSize: 12, fontWeight: 600, letterSpacing: 1, textTransform: "uppercase", color: "#4A4238", marginBottom: 4 }}>2 — Your Swing Videos</p>
                  <p className="sans" style={{ fontSize: 13, color: "#6B6358", marginBottom: 16 }}>Upload 3 videos of the same club from each angle — front, back, and behind.</p>

                  <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                    {[
                      { label: "Front View", icon: "⬛", key: "front", file: videoFront, ref: frontFileRef, set: setVideoFront },
                      { label: "Back View", icon: "⬜", key: "back", file: videoBack, ref: backFileRef, set: setVideoBack },
                      { label: "Behind View", icon: "🔲", key: "behind", file: videoBehind, ref: behindFileRef, set: setVideoBehind },
                    ].map(({ label, icon, file, ref, set }) => (
                      <div key={label}>
                        <label className="sans" style={{ fontSize: 12, color: "#6B6358", display: "block", marginBottom: 6, fontWeight: 600 }}>{label} <span style={{ color: "#B84040" }}>*</span></label>
                        <div className={`upload-zone${file ? " has-file" : ""}`} style={{ padding: "20px 16px" }} onClick={() => ref.current.click()}>
                          <input ref={ref} type="file" accept="video/*" onChange={e => { const f = e.target.files?.[0]; if (f) set(f); }} />
                          {file ? (
                            <div style={{ display: "flex", alignItems: "center", gap: 10, justifyContent: "center" }}>
                              <span style={{ fontSize: 18 }}>🎬</span>
                              <p className="sans" style={{ color: G, fontWeight: 600, fontSize: 13 }}>{file.name}</p>
                              <span className="sans" style={{ color: "#7A7268", fontSize: 12 }}>· click to replace</span>
                            </div>
                          ) : (
                            <p className="sans" style={{ color: "#7A7268", fontSize: 13 }}>⬆ Upload <strong style={{ color: "#1A1008" }}>{label}</strong> video <span style={{ color: "#A0998A" }}>MP4, MOV</span></p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div style={{ marginTop: 16 }}>
                    <label className="sans" style={{ fontSize: 12, color: "#6B6358", display: "block", marginBottom: 6, fontWeight: 600 }}>Club Used <span style={{ color: "#B84040" }}>*</span></label>
                    <input className="textarea" style={{ minHeight: "unset", padding: "12px 14px" }} placeholder="e.g. 7-iron, driver, pitching wedge…" value={clubUsed} onChange={e => setClubUsed(e.target.value)} />
                  </div>
                </div>

                {/* 3 — Description */}
                <div className="card" style={{ marginBottom: 24 }}>
                  <p className="sans" style={{ fontSize: 12, fontWeight: 600, letterSpacing: 1, textTransform: "uppercase", color: "#4A4238", marginBottom: 12 }}>3 — Describe the problems you're having with your golf swing <span style={{ color: "#B84040" }}>*</span></p>
                  <textarea className="textarea" placeholder="e.g. Pain in my lower back after swinging, slicing to the right consistently, losing power on longer drives…" value={clientDesc} onChange={e => setClientDesc(e.target.value)} />
                </div>

                {/* 4 — Golf background */}
                <div className="card" style={{ marginBottom: 24 }}>
                  <p className="sans" style={{ fontSize: 12, fontWeight: 600, letterSpacing: 1, textTransform: "uppercase", color: "#4A4238", marginBottom: 16 }}>4 — Your Golf Background</p>
                  <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                    <div>
                      <label className="sans" style={{ fontSize: 12, color: "#6B6358", display: "block", marginBottom: 6 }}>How long have you been working on the Moe Norman Swing? <span style={{ color: "#B84040" }}>*</span></label>
                      <input className="textarea" style={{ minHeight: "unset", padding: "12px 14px" }} placeholder="e.g. 6 months, just started, 2 years…" value={moeNormanExp} onChange={e => setMoeNormanExp(e.target.value)} />
                    </div>
                    <div>
                      <label className="sans" style={{ fontSize: 12, color: "#6B6358", display: "block", marginBottom: 6 }}>Have you taken lessons from someone who teaches Moe's swing? <span style={{ color: "#B84040" }}>*</span></label>
                      <input className="textarea" style={{ minHeight: "unset", padding: "12px 14px" }} placeholder="e.g. Yes, with Todd Graves / No, self-taught from videos…" value={moeLessons} onChange={e => setMoeLessons(e.target.value)} />
                    </div>
                    <div>
                      <label className="sans" style={{ fontSize: 12, color: "#6B6358", display: "block", marginBottom: 6 }}>What's your handicap? <span style={{ color: "#B84040" }}>*</span></label>
                      <input className="textarea" style={{ minHeight: "unset", padding: "12px 14px" }} placeholder="e.g. 12, scratch, not sure yet…" value={handicap} onChange={e => setHandicap(e.target.value)} />
                    </div>
                    <div>
                      <label className="sans" style={{ fontSize: 12, color: "#6B6358", display: "block", marginBottom: 6 }}>How much do you play? <span style={{ color: "#B84040" }}>*</span></label>
                      <input className="textarea" style={{ minHeight: "unset", padding: "12px 14px" }} placeholder="e.g. Once a week, a few times a month, weekends only…" value={howMuchPlay} onChange={e => setHowMuchPlay(e.target.value)} />
                    </div>
                    <div>
                      <label className="sans" style={{ fontSize: 12, color: "#6B6358", display: "block", marginBottom: 6 }}>How long have you played golf? <span style={{ color: "#B84040" }}>*</span></label>
                      <input className="textarea" style={{ minHeight: "unset", padding: "12px 14px" }} placeholder="e.g. 3 years, started as a kid, picked it up last year…" value={yearsPlayed} onChange={e => setYearsPlayed(e.target.value)} />
                    </div>
                  </div>
                </div>

                {/* 5 — Package */}
                <div className="card" style={{ marginBottom: 32 }}>
                  <p className="sans" style={{ fontSize: 12, fontWeight: 600, letterSpacing: 1, textTransform: "uppercase", color: "#4A4238", marginBottom: 16 }}>5 — Choose Your Package</p>
                  <div onClick={() => setSelectedPackage("single")} style={{ border: `2px solid ${selectedPackage === "single" ? G : "#D0C9B8"}`, padding: "18px 20px", marginBottom: 12, cursor: "pointer", background: selectedPackage === "single" ? "rgba(4,107,52,.04)" : "#fff", transition: "all .2s", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <div>
                      <p className="sans" style={{ fontWeight: 600, fontSize: 15, color: "#1A1008", marginBottom: 3 }}>Single Lesson</p>
                      <p className="sans" style={{ fontSize: 13, color: "#6B6358" }}>One video swing analysis · <span style={{ color: "#7A7268" }}>Within 5 business days</span></p>
                    </div>
                    <p className="sans" style={{ fontSize: 20, fontWeight: 700, color: G }}>$115 USD</p>
                  </div>

                  <div onClick={() => setSelectedPackage("accelerated")} style={{ border: `2px solid ${selectedPackage === "accelerated" ? G : "#D0C9B8"}`, padding: "18px 20px", marginBottom: 12, cursor: "pointer", background: selectedPackage === "accelerated" ? "rgba(4,107,52,.04)" : "#fff", transition: "all .2s", display: "flex", justifyContent: "space-between", alignItems: "center", position: "relative" }}>
                    <div style={{ position: "absolute", top: -11, left: 16 }}>
                      <span style={{ background: "#C47D1A", color: "#fff", fontFamily: "'Barlow Condensed',sans-serif", fontWeight: 700, fontSize: 11, letterSpacing: 1.5, textTransform: "uppercase", padding: "3px 10px" }}>Fast Track</span>
                    </div>
                    <div>
                      <p className="sans" style={{ fontWeight: 600, fontSize: 15, color: "#1A1008", marginBottom: 3 }}>Accelerated Review</p>
                      <p className="sans" style={{ fontSize: 13, color: "#6B6358" }}>Single analysis · <span style={{ color: "#C47D1A", fontWeight: 600 }}>Within 2 business days</span></p>
                    </div>
                    <p className="sans" style={{ fontSize: 20, fontWeight: 700, color: G }}>$200 USD</p>
                  </div>

                  <div onClick={() => setSelectedPackage("bundle")} style={{ border: `2px solid ${selectedPackage === "bundle" ? G : "#D0C9B8"}`, padding: "18px 20px", cursor: "pointer", background: selectedPackage === "bundle" ? "rgba(4,107,52,.04)" : "#fff", transition: "all .2s", display: "flex", justifyContent: "space-between", alignItems: "center", position: "relative" }}>
                    <div style={{ position: "absolute", top: -11, left: 16 }}>
                      <span style={{ background: G, color: CREAM, fontFamily: "'Barlow Condensed',sans-serif", fontWeight: 700, fontSize: 11, letterSpacing: 1.5, textTransform: "uppercase", padding: "3px 10px" }}>Best Value</span>
                    </div>
                    <div>
                      <p className="sans" style={{ fontWeight: 600, fontSize: 15, color: "#1A1008", marginBottom: 3 }}>5-Lesson Bundle</p>
                      <p className="sans" style={{ fontSize: 13, color: "#6B6358" }}>5 analyses — pay for 4, get 1 free · <span style={{ color: "#7A7268" }}>Within 5 business days each</span></p>
                    </div>
                    <div style={{ textAlign: "right" }}>
                      <p className="sans" style={{ fontSize: 20, fontWeight: 700, color: G }}>$460 USD</p>
                      <p className="sans" style={{ fontSize: 12, color: "#A0998A", textDecoration: "line-through" }}>$575</p>
                    </div>
                  </div>
                  <div style={{ marginTop: 20, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <p className="sans" style={{ fontSize: 13, color: "#6B6358" }}>
                      {selectedPackage === "bundle" ? "You save $115 — one free lesson" : selectedPackage === "accelerated" ? "Priority review within 2 business days" : "Reviewed within 5 business days"}
                    </p>
                    <button className={paymentDone ? "btn-ghost" : "btn-secondary"} onClick={() => setPaymentDone(true)} style={{ fontSize: 13, padding: "10px 20px" }}>
                      {paymentDone ? "✓ Paid" : `Pay $${selectedPackage === "bundle" ? "460" : selectedPackage === "accelerated" ? "200" : "115"}`}
                    </button>
                  </div>
                </div>

                {(() => {
                  const allFilled = videoFront && videoBack && videoBehind && clubUsed && clientDesc && paymentDone && clientName && clientEmail && moeNormanExp && moeLessons && handicap && howMuchPlay && yearsPlayed;
                  return (
                    <button
                      onClick={() => { if (allFilled) { selectedPackage === "bundle" ? setClientStep("bundle_dashboard") : setClientStep("waiting"); } }}
                      disabled={!allFilled}
                      style={{ width: "100%", padding: 16, fontSize: 15, background: !allFilled ? "#D6CFBE" : G, color: !allFilled ? "#9A9288" : CREAM, border: "none", cursor: !allFilled ? "not-allowed" : "pointer", fontFamily: "'Barlow Condensed',sans-serif", fontWeight: 700, letterSpacing: 1.5, textTransform: "uppercase", transition: "all .2s" }}>
                      Submit to Instructor →
                    </button>
                  );
                })()}
              </>
            )}

            {/* STEP: WAITING (single lesson) */}
            {clientStep === "waiting" && (
              <div style={{ textAlign: "center", padding: "40px 0 48px" }}>
                <div style={{ fontSize: 52, marginBottom: 20 }}>⏱</div>
                <h1 style={{ fontSize: 34, marginBottom: 12 }}>In <em>Instructor's Queue</em></h1>
                <p className="sans" style={{ color: "#4A4238", fontSize: 15, maxWidth: 420, margin: "0 auto 32px" }}>Your video has been submitted and payment confirmed. Your instructor will review your clip and send feedback within 24 hours.</p>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 10, marginBottom: 40 }}>
                  <div className="progress-dot pulse" style={{ background: G }}></div>
                  <span className="sans" style={{ color: G, fontSize: 13, fontWeight: 500 }}>Awaiting instructor response</span>
                </div>
                <div className="card" style={{ textAlign: "left", maxWidth: 480, margin: "0 auto 32px" }}>
                  <p className="sans" style={{ fontSize: 12, color: "#6B6358", letterSpacing: 1, textTransform: "uppercase", marginBottom: 10 }}>Your submission</p>
                  <p className="sans" style={{ color: G, fontSize: 13, marginBottom: 4 }}>🎬 {clientVideo?.name}</p>
                  <p className="sans" style={{ color: "#3D3628", fontSize: 13, lineHeight: 1.6 }}>{clientDesc}</p>
                </div>
                <button className="btn-secondary" onClick={() => setClientStep("review")}>Preview Instructor Response (demo) →</button>
              </div>
            )}

            {/* STEP: BUNDLE DASHBOARD */}
            {clientStep === "bundle_dashboard" && (
              <>
                <div style={{ marginBottom: 32 }}>
                  <span className="tag tag-gold" style={{ marginBottom: 14, display: "block" }}>5-Lesson Bundle</span>
                  <h1 style={{ fontSize: 38, lineHeight: 1.15, marginBottom: 10 }}>Your <em>Progress</em></h1>
                  <p className="sans" style={{ color: "#4A4238", fontSize: 15 }}>Track each lesson below. Submit a new video once your instructor has responded to unlock the next round.</p>
                </div>

                {/* Progress bar */}
                <div className="card" style={{ marginBottom: 28 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                    <p className="sans" style={{ fontSize: 13, fontWeight: 600, color: "#1A1008" }}>Lessons completed</p>
                    <p className="sans" style={{ fontSize: 13, color: G, fontWeight: 600 }}>{completedLessons} / {TOTAL_BUNDLE}</p>
                  </div>
                  <div style={{ height: 8, background: "#EDE8DC", borderRadius: 4, overflow: "hidden" }}>
                    <div style={{ height: "100%", width: `${(completedLessons / TOTAL_BUNDLE) * 100}%`, background: G, borderRadius: 4, transition: "width .4s" }} />
                  </div>
                </div>

                {/* Lesson list */}
                <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 28 }}>
                  {bundleLessons.map((lesson) => {
                    const isClickable = lesson.status === "responded" || lesson.status === "awaiting_review";
                    const isNext = lesson.status === "locked" && lesson.lessonNum === (bundleLessons.find(l => l.status === "locked")?.lessonNum);
                    return (
                      <div key={lesson.lessonNum}
                        className={`lesson-row${isClickable ? " clickable" : lesson.status === "locked" ? " locked" : ""}`}
                        onClick={() => { if (isClickable) { setActiveBundleLesson(lesson); setClientStep("review_lesson"); } }}>
                        <div className="lesson-num" style={{ background: lesson.status === "locked" ? "#EDE8DC" : lesson.status === "awaiting_review" ? "rgba(196,125,26,.15)" : "rgba(4,107,52,.15)", color: lesson.status === "locked" ? "#A0998A" : lesson.status === "awaiting_review" ? "#C47D1A" : G }}>
                          {lesson.status === "responded" || lesson.status === "feedback_given" ? "✓" : lesson.lessonNum}
                        </div>
                        <div style={{ flex: 1 }}>
                          <p className="sans" style={{ fontWeight: 600, fontSize: 14, color: lesson.status === "locked" ? "#A0998A" : "#1A1008", marginBottom: 2 }}>Lesson {lesson.lessonNum}</p>
                          <p className="sans" style={{ fontSize: 12, color: statusColor(lesson.status) }}>{statusLabel(lesson.status)}</p>
                        </div>
                        {lesson.status === "awaiting_review" && <div className="progress-dot pulse" style={{ background: "#C47D1A" }} />}
                        {lesson.status === "responded" && <span style={{ color: G, fontSize: 18 }}>→</span>}
                        {isNext && <span className="tag" style={{ background: "rgba(4,107,52,.1)", color: G, fontSize: 11 }}>Up Next</span>}
                      </div>
                    );
                  })}
                </div>

                {/* CTA: submit next video if a lesson is responded */}
                {bundleLessons.some(l => l.status === "responded") && nextLesson && (
                  <div className="card" style={{ marginBottom: 16, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16 }}>
                    <div>
                      <p className="sans" style={{ fontWeight: 600, fontSize: 14, marginBottom: 2 }}>Ready for Lesson {nextLesson.lessonNum}?</p>
                      <p className="sans" style={{ fontSize: 13, color: "#6B6358" }}>Upload your next swing video to keep the momentum going.</p>
                    </div>
                    <button className="btn-primary" style={{ whiteSpace: "nowrap", padding: "11px 20px", fontSize: 13 }}
                      onClick={() => {
                        setBundleLessons(prev => prev.map(l => l.lessonNum === nextLesson.lessonNum ? { ...l, status: "awaiting_review", clientVideoName: "swing_next.mp4", submittedAt: "just now" } : l));
                      }}>
                      Submit Video →
                    </button>
                  </div>
                )}

                {completedLessons === TOTAL_BUNDLE && (
                  <div className="card" style={{ textAlign: "center", padding: "40px 28px" }}>
                    <div style={{ fontSize: 40, marginBottom: 12 }}>🏆</div>
                    <h2 style={{ fontSize: 28, marginBottom: 8 }}>Bundle Complete!</h2>
                    <p className="sans" style={{ color: "#4A4238", fontSize: 15, marginBottom: 24 }}>You've completed all 5 lessons. Incredible work on your Moe Norman swing!</p>
                    <a href="https://share.google/RdKL0GiDE18XKibGj" target="_blank" rel="noopener noreferrer"
                      style={{ display: "inline-flex", alignItems: "center", gap: 8, background: "#fff", border: `1.5px solid #D0C9B8`, padding: "10px 20px", textDecoration: "none", fontFamily: "'Barlow Condensed',sans-serif", fontWeight: 700, fontSize: 14, letterSpacing: 1, textTransform: "uppercase", color: "#1A1008" }}>
                      <svg width="18" height="18" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/></svg>
                      Leave a Google Review
                    </a>
                  </div>
                )}
              </>
            )}

            {/* STEP: VIEW A SINGLE BUNDLE LESSON */}
            {clientStep === "review_lesson" && activeBundleLesson && (
              <>
                <button className="btn-ghost" style={{ marginBottom: 28, padding: "8px 16px", fontSize: 12 }} onClick={() => { setClientStep("bundle_dashboard"); setActiveBundleLesson(null); }}>← Back to Bundle</button>
                <span className="tag tag-gold" style={{ marginBottom: 14, display: "block" }}>Lesson {activeBundleLesson.lessonNum} of {TOTAL_BUNDLE}</span>
                <h1 style={{ fontSize: 36, marginBottom: 32 }}>Instructor <em>Feedback</em></h1>

                {activeBundleLesson.status === "awaiting_review" && (
                  <div className="card" style={{ textAlign: "center", padding: "48px 28px" }}>
                    <div style={{ fontSize: 40, marginBottom: 16 }}>⏱</div>
                    <h2 style={{ fontSize: 26, marginBottom: 10 }}>In Review</h2>
                    <p className="sans" style={{ color: "#4A4238", fontSize: 15 }}>Your instructor is reviewing Lesson {activeBundleLesson.lessonNum}. You'll receive an email when feedback is ready.</p>
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8, marginTop: 20 }}>
                      <div className="progress-dot pulse" style={{ background: "#C47D1A" }} />
                      <span className="sans" style={{ color: "#C47D1A", fontSize: 13 }}>Awaiting instructor response</span>
                    </div>
                  </div>
                )}

                {activeBundleLesson.status === "responded" && (
                  <>
                    <div className="card" style={{ marginBottom: 20 }}>
                      <p className="sans" style={{ fontSize: 12, fontWeight: 600, letterSpacing: 1, textTransform: "uppercase", color: "#4A4238", marginBottom: 16 }}>Instructor's Video</p>
                      <div style={{ background: "#EDE8DC", aspectRatio: "16/9", display: "flex", alignItems: "center", justifyContent: "center", border: "1px solid #D0C9B8" }}>
                        <div style={{ textAlign: "center" }}>
                          <div style={{ fontSize: 40, color: G, marginBottom: 8 }}>▶</div>
                          <p className="sans" style={{ color: "#7A7268", fontSize: 13 }}>instructor_lesson{activeBundleLesson.lessonNum}.mp4</p>
                        </div>
                      </div>
                    </div>
                    <div className="card" style={{ marginBottom: 28 }}>
                      <p className="sans" style={{ fontSize: 12, fontWeight: 600, letterSpacing: 1, textTransform: "uppercase", color: "#4A4238", marginBottom: 14 }}>Instructor's Notes</p>
                      <p className="sans" style={{ color: "#2A2418", fontSize: 15, lineHeight: 1.75 }}>{activeBundleLesson.instructorNotes}</p>
                    </div>
                    <button className="btn-primary" style={{ width: "100%", padding: 16, fontSize: 15 }} onClick={() => {
                      setBundleLessons(prev => prev.map(l => l.lessonNum === activeBundleLesson.lessonNum ? { ...l, status: "feedback_given" } : l));
                      setClientStep("bundle_dashboard");
                      setActiveBundleLesson(null);
                    }}>
                      Mark as Reviewed ✓
                    </button>
                  </>
                )}
              </>
            )}

            {/* STEP: SINGLE LESSON REVIEW */}
            {clientStep === "review" && (
              <>
                <span className="tag tag-green" style={{ marginBottom: 14, display: "block" }}>Instructor Responded</span>
                <h1 style={{ fontSize: 36, lineHeight: 1.2, marginBottom: 8 }}>Your feedback<br />is <em>ready</em></h1>
                <p className="sans" style={{ color: "#4A4238", fontSize: 14, marginBottom: 36 }}>From {coachName}</p>
                <div className="card" style={{ marginBottom: 20 }}>
                  <p className="sans" style={{ fontSize: 12, fontWeight: 600, letterSpacing: 1, textTransform: "uppercase", color: "#4A4238", marginBottom: 16 }}>Instructor's Video Response</p>
                  <div style={{ background: "#EDE8DC", aspectRatio: "16/9", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 16, border: "1px solid #D0C9B8" }}>
                    <div style={{ textAlign: "center" }}>
                      <div style={{ fontSize: 40, marginBottom: 8, color: G }}>▶</div>
                      <p className="sans" style={{ color: "#7A7268", fontSize: 13 }}>instructor_feedback.mp4</p>
                    </div>
                  </div>
                </div>
                <div className="card" style={{ marginBottom: 32 }}>
                  <p className="sans" style={{ fontSize: 12, fontWeight: 600, letterSpacing: 1, textTransform: "uppercase", color: "#4A4238", marginBottom: 14 }}>Instructor's Notes</p>
                  <p className="sans" style={{ color: "#2A2418", fontSize: 15, lineHeight: 1.75 }}>Great clip — I can see the issue clearly. Your weight shift is happening before your hands come through impact, which is pushing the ball right. Try this drill: slow-motion swings focusing on keeping your right heel down until after contact. Also, your grip looks about 2 degrees too strong — loosen the pinky finger pressure on your trail hand.</p>
                  <div className="divider" />
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                    {["Weight shift", "Grip pressure", "Impact position"].map(t => (<span key={t} className="tag tag-gold">{t}</span>))}
                  </div>
                </div>
                <button className="btn-primary" style={{ width: "100%", padding: 16, fontSize: 15 }} onClick={() => setClientStep("feedback_sent")}>Leave Feedback →</button>
                <button className="btn-ghost" style={{ width: "100%", marginTop: 10, padding: 14 }} onClick={() => setClientStep("waiting")}>← Back</button>
              </>
            )}

            {/* STEP: FEEDBACK (single lesson) */}
            {clientStep === "feedback_sent" && (
              <>
                <span className="tag tag-blue" style={{ marginBottom: 14, display: "block" }}>Your Feedback</span>
                <h1 style={{ fontSize: 36, lineHeight: 1.2, marginBottom: 32 }}>How was<br /><em>the session?</em></h1>
                <div className="card" style={{ marginBottom: 20, textAlign: "center" }}>
                  <p className="sans" style={{ fontSize: 13, color: "#4A4238", marginBottom: 20 }}>Rate Your Instructor</p>
                  <div style={{ display: "flex", justifyContent: "center", gap: 6, marginBottom: 8 }}>
                    {[1,2,3,4,5].map(n => (
                      <span key={n} className="star" style={{ color: n <= (hoverRating || rating) ? G : "#B8B0A0" }}
                        onMouseEnter={() => setHoverRating(n)} onMouseLeave={() => setHoverRating(0)} onClick={() => setRating(n)}>★</span>
                    ))}
                  </div>
                  {rating > 0 && <p className="sans" style={{ color: "#4A4238", fontSize: 13 }}>{["","Poor","Fair","Good","Great","Excellent!"][rating]}</p>}
                </div>
                <div className="card" style={{ marginBottom: 28 }}>
                  <p className="sans" style={{ fontSize: 12, fontWeight: 600, letterSpacing: 1, textTransform: "uppercase", color: "#4A4238", marginBottom: 12 }}>Message to Instructor <span style={{ color: "#7A7268", fontWeight: 400, textTransform: "none", letterSpacing: 0 }}>(optional)</span></p>
                  <textarea className="textarea" placeholder="This was super helpful! The tip about weight shift clicked immediately. Looking forward to our next session…" value={feedbackText} onChange={e => setFeedbackText(e.target.value)} />
                </div>
                <button className="btn-primary" style={{ width: "100%", padding: 16, fontSize: 15 }}
                  onClick={() => { alert("Feedback sent! Thank you."); setClientStep("upload"); setClientVideo(null); setClientDesc(""); setFeedbackText(""); setRating(0); setPaymentDone(false); }}>
                  Send Feedback ✓
                </button>
                <div className="card" style={{ marginTop: 16, marginBottom: 10, textAlign: "center", padding: "22px 24px" }}>
                  <p className="sans" style={{ fontSize: 13, color: "#4A4238", marginBottom: 12 }}>Enjoying your lessons? A Google review means the world to us.</p>
                  <a href="https://share.google/RdKL0GiDE18XKibGj" target="_blank" rel="noopener noreferrer"
                    style={{ display: "inline-flex", alignItems: "center", gap: 8, background: "#fff", border: "1.5px solid #D0C9B8", padding: "10px 20px", textDecoration: "none", fontFamily: "'Barlow Condensed',sans-serif", fontWeight: 700, fontSize: 14, letterSpacing: 1, textTransform: "uppercase", color: "#1A1008", transition: "border-color .2s" }}
                    onMouseEnter={e => e.currentTarget.style.borderColor = G} onMouseLeave={e => e.currentTarget.style.borderColor = "#D0C9B8"}>
                    <svg width="18" height="18" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/></svg>
                    Leave a Google Review
                  </a>
                </div>
                <button className="btn-ghost" style={{ width: "100%", marginTop: 4, padding: 14 }} onClick={() => setClientStep("review")}>← Back to Review</button>
              </>
            )}
          </div>
        )}

        {/* ─── INSTRUCTOR FLOW ─── */}
        {view === VIEWS.COACH && (
          <div className="slide-in">

            {/* INBOX */}
            {coachStep === "inbox" && (
              <>
                <div style={{ marginBottom: 40 }}>
                  <span className="tag tag-gold" style={{ marginBottom: 14, display: "block" }}>Instructor Dashboard</span>
                  <h1 style={{ fontSize: 38, lineHeight: 1.15, marginBottom: 10 }}>Pending<br /><em>submissions</em></h1>
                  <p className="sans" style={{ color: "#4A4238", fontSize: 15 }}>Review client clips and send your instructor response.</p>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                  {mockSessions.map(s => (
                    <div key={s.id} className="session-row" onClick={() => { setSelectedSession(s); setCoachStep("respond"); }}>
                      <div style={{ display: "flex", alignItems: "flex-start", gap: 16 }}>
                        <div className="avatar" style={{ background: s.avatarColor }}>{s.avatar}</div>
                        <div style={{ flex: 1 }}>
                          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4 }}>
                            <span className="sans" style={{ fontWeight: 600, fontSize: 15 }}>{s.client}</span>
                            <span className="tag tag-gold">{s.amount}</span>
                            {s.packageType === "bundle" && (
                              <span className="tag" style={{ background: "rgba(4,107,52,.1)", color: G, fontSize: 11 }}>Bundle — Lesson {s.currentLesson} of {TOTAL_BUNDLE}</span>
                            )}
                          </div>
                          <p className="sans" style={{ color: G, fontSize: 13, marginBottom: 6 }}>Golf — Moe Norman Swing</p>
                          <p className="sans" style={{ color: "#5C5448", fontSize: 13, lineHeight: 1.5 }}>{s.clientDesc.slice(0, 100)}…</p>
                          <p className="sans" style={{ color: "#7A7268", fontSize: 12, marginTop: 8 }}>🎬 {s.clientVideoName} · {s.uploaded}</p>
                        </div>
                        <span style={{ color: G, fontSize: 20, marginTop: 2 }}>→</span>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}

            {/* RESPOND */}
            {coachStep === "respond" && selectedSession && (
              <>
                <button className="btn-ghost" style={{ marginBottom: 28, padding: "8px 16px", fontSize: 12 }} onClick={() => { setCoachStep("inbox"); setSelectedSession(null); setCoachVideo(null); setCoachNote(""); }}>← Back to Inbox</button>

                <span className="tag tag-gold" style={{ marginBottom: 14, display: "block" }}>
                  {selectedSession.packageType === "bundle" ? `Bundle — Lesson ${selectedSession.currentLesson} of ${TOTAL_BUNDLE}` : "Single Lesson"}
                </span>
                <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 24 }}>
                  <div className="avatar" style={{ background: selectedSession.avatarColor, width: 48, height: 48 }}>{selectedSession.avatar}</div>
                  <div>
                    <h2 style={{ fontSize: 26 }}>{selectedSession.client}</h2>
                    <p className="sans" style={{ color: "#4A4238", fontSize: 14 }}>Golf — Moe Norman Swing</p>
                  </div>
                </div>

                {/* Bundle history */}
                {selectedSession.packageType === "bundle" && selectedSession.lessons.filter(l => l.status === "responded").length > 0 && (
                  <div className="card" style={{ marginBottom: 20, background: "#F5F0E8" }}>
                    <p className="sans" style={{ fontSize: 12, fontWeight: 600, letterSpacing: 1, textTransform: "uppercase", color: "#4A4238", marginBottom: 14 }}>Previous Lessons</p>
                    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                      {selectedSession.lessons.filter(l => l.status === "responded").map(l => (
                        <div key={l.lessonNum} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 14px", background: "#fff", border: "1px solid #D0C9B8" }}>
                          <div className="lesson-num" style={{ background: "rgba(4,107,52,.12)", color: G, width: 28, height: 28, fontSize: 13 }}>✓</div>
                          <div style={{ flex: 1 }}>
                            <p className="sans" style={{ fontSize: 13, fontWeight: 600, marginBottom: 1 }}>Lesson {l.lessonNum}</p>
                            <p className="sans" style={{ fontSize: 12, color: "#7A7268" }}>{l.instructorNotes?.slice(0, 70)}…</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="card" style={{ marginBottom: 20 }}>
                  <p className="sans" style={{ fontSize: 12, fontWeight: 600, letterSpacing: 1, textTransform: "uppercase", color: "#4A4238", marginBottom: 12 }}>Client's Video</p>
                  <div style={{ background: "#EDE8DC", aspectRatio: "16/9", display: "flex", alignItems: "center", justifyContent: "center", border: "1px solid #D0C9B8", marginBottom: 14 }}>
                    <div style={{ textAlign: "center" }}>
                      <div style={{ fontSize: 36, color: G, marginBottom: 6 }}>▶</div>
                      <p className="sans" style={{ color: "#7A7268", fontSize: 13 }}>{selectedSession.clientVideoName}</p>
                    </div>
                  </div>
                  <p className="sans" style={{ fontSize: 12, color: "#6B6358", letterSpacing: 1, textTransform: "uppercase", marginBottom: 8 }}>Client's Note</p>
                  <p className="sans" style={{ color: "#3D3628", fontSize: 14, lineHeight: 1.7 }}>{selectedSession.clientDesc}</p>
                </div>

                <div className="divider" />

                <div className="card" style={{ marginBottom: 20 }}>
                  <p className="sans" style={{ fontSize: 12, fontWeight: 600, letterSpacing: 1, textTransform: "uppercase", color: "#4A4238", marginBottom: 14 }}>Your Response Video</p>
                  <div className={`upload-zone${coachVideo ? " has-file" : ""}`} onClick={() => coachFileRef.current.click()}>
                    <input ref={coachFileRef} type="file" accept="video/*" onChange={handleCoachVideoUpload} />
                    {coachVideo ? (
                      <><div style={{ fontSize: 26, marginBottom: 6 }}>🎬</div>
                        <p className="sans" style={{ color: G, fontWeight: 600, fontSize: 14 }}>{coachVideo.name}</p>
                        <p className="sans" style={{ color: "#6B6358", fontSize: 12, marginTop: 3 }}>Click to replace</p></>
                    ) : (
                      <><div style={{ fontSize: 30, marginBottom: 8 }}>⬆</div>
                        <p className="sans" style={{ color: "#4A4238", fontSize: 14 }}>Upload your feedback video</p>
                        <p className="sans" style={{ color: "#7A7268", fontSize: 12, marginTop: 3 }}>MP4, MOV — up to 200 MB</p></>
                    )}
                  </div>
                </div>

                <div className="card" style={{ marginBottom: 32 }}>
                  <p className="sans" style={{ fontSize: 12, fontWeight: 600, letterSpacing: 1, textTransform: "uppercase", color: "#4A4238", marginBottom: 12 }}>Your Written Notes</p>
                  <textarea className="textarea" placeholder="Describe your observations and drills clearly. Reference timestamps if helpful…" style={{ minHeight: 140 }} value={coachNote} onChange={e => setCoachNote(e.target.value)} />
                </div>

                <button onClick={() => { if (coachVideo && coachNote) setCoachStep("done"); }}
                  style={{ width: "100%", padding: 16, fontSize: 15, background: (!coachVideo || !coachNote) ? "#D6CFBE" : G, color: (!coachVideo || !coachNote) ? "#9A9288" : CREAM, border: "none", cursor: (!coachVideo || !coachNote) ? "not-allowed" : "pointer", fontFamily: "'Barlow Condensed',sans-serif", fontWeight: 700, fontSize: 15, letterSpacing: 1.5, textTransform: "uppercase", transition: "all .2s" }}>
                  Send Response to Client →
                </button>
              </>
            )}

            {/* DONE */}
            {coachStep === "done" && (
              <div style={{ textAlign: "center", padding: "60px 0" }}>
                <div style={{ fontSize: 52, marginBottom: 20 }}>✓</div>
                <h1 style={{ fontSize: 34, marginBottom: 12 }}>Response <em>Sent</em></h1>
                <p className="sans" style={{ color: "#4A4238", fontSize: 15, maxWidth: 400, margin: "0 auto 16px" }}>
                  Feedback delivered to <strong style={{ color: "#1A1008" }}>{selectedSession?.client}</strong>. They'll be notified by email immediately.
                </p>
                {selectedSession?.packageType === "bundle" && selectedSession.currentLesson < TOTAL_BUNDLE && (
                  <p className="sans" style={{ color: G, fontSize: 14, marginBottom: 32, fontWeight: 600 }}>
                    Lesson {selectedSession.currentLesson} of {TOTAL_BUNDLE} complete — {TOTAL_BUNDLE - selectedSession.currentLesson} remaining in their bundle.
                  </p>
                )}
                <button className="btn-primary" onClick={() => { setCoachStep("inbox"); setSelectedSession(null); setCoachVideo(null); setCoachNote(""); }}>
                  Back to Inbox
                </button>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
