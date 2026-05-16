import { useState, useMemo } from "react";

const INITIAL_BOOKS = [
  { id: 1, title: "The Great Gatsby", author: "F. Scott Fitzgerald", genre: "Fiction", isbn: "978-0743273565", copies: 3, available: 2 },
  { id: 2, title: "To Kill a Mockingbird", author: "Harper Lee", genre: "Fiction", isbn: "978-0061935466", copies: 2, available: 1 },
  { id: 3, title: "1984", author: "George Orwell", genre: "Dystopian", isbn: "978-0451524935", copies: 4, available: 4 },
  { id: 4, title: "Pride and Prejudice", author: "Jane Austen", genre: "Romance", isbn: "978-0141439518", copies: 2, available: 2 },
  { id: 5, title: "The Alchemist", author: "Paulo Coelho", genre: "Fiction", isbn: "978-0062315007", copies: 3, available: 1 },
  { id: 6, title: "Sapiens", author: "Yuval Noah Harari", genre: "Non-Fiction", isbn: "978-0062316097", copies: 2, available: 2 },
];

const INITIAL_MEMBERS = [
  { id: "M001", name: "Aanya Sharma", email: "aanya@email.com", phone: "9876543210", joined: "2024-01-10" },
  { id: "M002", name: "Rohan Mehta", email: "rohan@email.com", phone: "9123456789", joined: "2024-02-14" },
  { id: "M003", name: "Priya Nair", email: "priya@email.com", phone: "9988776655", joined: "2024-03-05" },
];

const today = () => new Date().toISOString().split("T")[0];
const dueDate = () => {
  const d = new Date();
  d.setDate(d.getDate() + 14);
  return d.toISOString().split("T")[0];
};

const genId = (prefix, arr) => `${prefix}${String(arr.length + 1).padStart(3, "0")}`;

const Badge = ({ text, type = "neutral" }) => {
  const styles = {
    available: { background: "#EAF3DE", color: "#3B6D11" },
    issued: { background: "#FAEEDA", color: "#854F0B" },
    overdue: { background: "#FCEBEB", color: "#A32D2D" },
    returned: { background: "#E1F5EE", color: "#0F6E56" },
    neutral: { background: "#F1EFE8", color: "#5F5E5A" },
  };
  const s = styles[type] || styles.neutral;
  return (
    <span style={{ ...s, fontSize: 11, fontWeight: 500, padding: "2px 10px", borderRadius: 20, whiteSpace: "nowrap" }}>
      {text}
    </span>
  );
};

const Avatar = ({ name, size = 36, colorIndex = 0 }) => {
  const colors = [
    { bg: "#EEEDFE", color: "#3C3489" },
    { bg: "#E1F5EE", color: "#085041" },
    { bg: "#FAECE7", color: "#712B13" },
    { bg: "#E6F1FB", color: "#0C447C" },
    { bg: "#FBEAF0", color: "#72243E" },
  ];
  const c = colors[colorIndex % colors.length];
  const initials = name.split(" ").map(w => w[0]).slice(0, 2).join("").toUpperCase();
  return (
    <div style={{ width: size, height: size, borderRadius: "50%", background: c.bg, color: c.color, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 500, fontSize: size * 0.33, flexShrink: 0 }}>
      {initials}
    </div>
  );
};

const Input = ({ label, ...props }) => (
  <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
    {label && <label style={{ fontSize: 12, color: "var(--color-text-secondary)", fontWeight: 500 }}>{label}</label>}
    <input style={{ padding: "8px 12px", borderRadius: "var(--border-radius-md)", border: "0.5px solid var(--color-border-secondary)", background: "var(--color-background-primary)", color: "var(--color-text-primary)", fontSize: 14, outline: "none", width: "100%", boxSizing: "border-box" }} {...props} />
  </div>
);

const Select = ({ label, children, ...props }) => (
  <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
    {label && <label style={{ fontSize: 12, color: "var(--color-text-secondary)", fontWeight: 500 }}>{label}</label>}
    <select style={{ padding: "8px 12px", borderRadius: "var(--border-radius-md)", border: "0.5px solid var(--color-border-secondary)", background: "var(--color-background-primary)", color: "var(--color-text-primary)", fontSize: 14, outline: "none", width: "100%", boxSizing: "border-box" }} {...props}>{children}</select>
  </div>
);

const Btn = ({ children, variant = "primary", style = {}, ...props }) => {
  const base = { padding: "8px 18px", borderRadius: "var(--border-radius-md)", fontSize: 13, fontWeight: 500, cursor: "pointer", border: "0.5px solid", transition: "opacity 0.15s", ...style };
  const variants = {
    primary: { background: "#534AB7", color: "#fff", borderColor: "#534AB7" },
    danger: { background: "#A32D2D", color: "#fff", borderColor: "#A32D2D" },
    success: { background: "#0F6E56", color: "#fff", borderColor: "#0F6E56" },
    ghost: { background: "transparent", color: "var(--color-text-primary)", borderColor: "var(--color-border-secondary)" },
  };
  return <button style={{ ...base, ...variants[variant] }} {...props}>{children}</button>;
};

const Modal = ({ title, onClose, children }) => (
  <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.35)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100 }}>
    <div style={{ background: "var(--color-background-primary)", borderRadius: "var(--border-radius-lg)", border: "0.5px solid var(--color-border-secondary)", padding: "1.5rem", width: 460, maxWidth: "95vw", boxSizing: "border-box" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.25rem" }}>
        <h3 style={{ margin: 0, fontSize: 16, fontWeight: 500 }}>{title}</h3>
        <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer", fontSize: 20, color: "var(--color-text-secondary)", lineHeight: 1 }}>×</button>
      </div>
      {children}
    </div>
  </div>
);

export default function LibraryApp() {
  const [tab, setTab] = useState("dashboard");
  const [books, setBooks] = useState(INITIAL_BOOKS);
  const [members, setMembers] = useState(INITIAL_MEMBERS);
  const [records, setRecords] = useState([]);
  const [search, setSearch] = useState("");
  const [searchType, setSearchType] = useState("title");
  const [modal, setModal] = useState(null);

  // Forms
  const [bookForm, setBookForm] = useState({ title: "", author: "", genre: "", isbn: "", copies: 1 });
  const [memberForm, setMemberForm] = useState({ name: "", email: "", phone: "" });
  const [issueForm, setIssueForm] = useState({ bookId: "", memberId: "" });
  const [returnId, setReturnId] = useState("");

  const filteredBooks = useMemo(() => {
    if (!search.trim()) return books;
    const q = search.toLowerCase();
    return books.filter(b => b[searchType]?.toLowerCase().includes(q));
  }, [books, search, searchType]);

  const stats = useMemo(() => ({
    totalBooks: books.reduce((s, b) => s + b.copies, 0),
    available: books.reduce((s, b) => s + b.available, 0),
    issued: records.filter(r => r.status === "issued").length,
    members: members.length,
  }), [books, records, members]);

  const addBook = () => {
    if (!bookForm.title || !bookForm.author) return;
    setBooks(prev => [...prev, { id: Date.now(), ...bookForm, copies: Number(bookForm.copies), available: Number(bookForm.copies) }]);
    setBookForm({ title: "", author: "", genre: "", isbn: "", copies: 1 });
    setModal(null);
  };

  const addMember = () => {
    if (!memberForm.name || !memberForm.email) return;
    const id = genId("M", members);
    setMembers(prev => [...prev, { id, ...memberForm, joined: today() }]);
    setMemberForm({ name: "", email: "", phone: "" });
    setModal(null);
  };

  const issueBook = () => {
    const book = books.find(b => b.id === Number(issueForm.bookId));
    const member = members.find(m => m.id === issueForm.memberId);
    if (!book || !member || book.available < 1) return;
    const record = {
      id: `R${Date.now()}`,
      bookId: book.id, bookTitle: book.title,
      memberId: member.id, memberName: member.name,
      issueDate: today(), dueDate: dueDate(), status: "issued"
    };
    setRecords(prev => [...prev, record]);
    setBooks(prev => prev.map(b => b.id === book.id ? { ...b, available: b.available - 1 } : b));
    setIssueForm({ bookId: "", memberId: "" });
    setModal(null);
  };

  const returnBook = (recordId) => {
    const rec = records.find(r => r.id === recordId);
    if (!rec) return;
    setRecords(prev => prev.map(r => r.id === recordId ? { ...r, status: "returned", returnDate: today() } : r));
    setBooks(prev => prev.map(b => b.id === rec.bookId ? { ...b, available: b.available + 1 } : b));
    setModal(null);
  };

  const deleteBook = (id) => setBooks(prev => prev.filter(b => b.id !== id));

  const navItems = [
    { key: "dashboard", icon: "📊", label: "Dashboard" },
    { key: "books", icon: "📚", label: "Books" },
    { key: "members", icon: "👥", label: "Members" },
    { key: "records", icon: "📋", label: "Records" },
  ];

  return (
    <div style={{ fontFamily: "Georgia, 'Times New Roman', serif", background: "var(--color-background-tertiary)", minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      {/* Header */}
      <header style={{ background: "#1a1230", padding: "0 2rem", display: "flex", alignItems: "center", justifyContent: "space-between", height: 56, flexShrink: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <span style={{ fontSize: 22 }}>🏛️</span>
          <span style={{ color: "#fff", fontSize: 17, fontWeight: 500, letterSpacing: "-0.3px" }}>Bibliotheca</span>
          <span style={{ color: "#7c6fcd", fontSize: 12, marginLeft: 4 }}>Library System</span>
        </div>
        <div style={{ display: "flex", gap: 4 }}>
          {navItems.map(n => (
            <button key={n.key} onClick={() => setTab(n.key)}
              style={{ padding: "6px 14px", borderRadius: 6, border: "none", cursor: "pointer", fontSize: 13, fontWeight: 500, background: tab === n.key ? "#534AB7" : "transparent", color: tab === n.key ? "#fff" : "#b0a8d9", transition: "all 0.15s" }}>
              {n.icon} {n.label}
            </button>
          ))}
        </div>
      </header>

      <main style={{ flex: 1, padding: "1.5rem 2rem", maxWidth: 1100, margin: "0 auto", width: "100%", boxSizing: "border-box" }}>

        {/* DASHBOARD */}
        {tab === "dashboard" && (
          <div>
            <h2 style={{ margin: "0 0 1.25rem", fontSize: 22, fontWeight: 500 }}>Dashboard</h2>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12, marginBottom: "1.5rem" }}>
              {[
                { label: "Total Volumes", value: stats.totalBooks, color: "#EEEDFE", tc: "#3C3489" },
                { label: "Available", value: stats.available, color: "#E1F5EE", tc: "#085041" },
                { label: "Issued", value: stats.issued, color: "#FAEEDA", tc: "#854F0B" },
                { label: "Members", value: stats.members, color: "#E6F1FB", tc: "#0C447C" },
              ].map(s => (
                <div key={s.label} style={{ background: s.color, borderRadius: "var(--border-radius-lg)", padding: "1rem 1.25rem" }}>
                  <div style={{ fontSize: 12, color: s.tc, marginBottom: 6, opacity: 0.8 }}>{s.label}</div>
                  <div style={{ fontSize: 30, fontWeight: 500, color: s.tc }}>{s.value}</div>
                </div>
              ))}
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
              <div style={{ background: "var(--color-background-primary)", border: "0.5px solid var(--color-border-tertiary)", borderRadius: "var(--border-radius-lg)", padding: "1.25rem" }}>
                <div style={{ fontSize: 14, fontWeight: 500, marginBottom: "1rem" }}>Recent Issues</div>
                {records.filter(r => r.status === "issued").slice(-5).reverse().length === 0
                  ? <div style={{ color: "var(--color-text-secondary)", fontSize: 13 }}>No active issues</div>
                  : records.filter(r => r.status === "issued").slice(-5).reverse().map(r => (
                    <div key={r.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 0", borderBottom: "0.5px solid var(--color-border-tertiary)" }}>
                      <div>
                        <div style={{ fontSize: 13, fontWeight: 500 }}>{r.bookTitle}</div>
                        <div style={{ fontSize: 12, color: "var(--color-text-secondary)" }}>{r.memberName} · Due {r.dueDate}</div>
                      </div>
                      <Badge text="Issued" type="issued" />
                    </div>
                  ))}
              </div>
              <div style={{ background: "var(--color-background-primary)", border: "0.5px solid var(--color-border-tertiary)", borderRadius: "var(--border-radius-lg)", padding: "1.25rem" }}>
                <div style={{ fontSize: 14, fontWeight: 500, marginBottom: "1rem" }}>Low Stock</div>
                {books.filter(b => b.available === 0).length === 0
                  ? <div style={{ color: "var(--color-text-secondary)", fontSize: 13 }}>All books have copies available</div>
                  : books.filter(b => b.available === 0).map(b => (
                    <div key={b.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 0", borderBottom: "0.5px solid var(--color-border-tertiary)" }}>
                      <div>
                        <div style={{ fontSize: 13, fontWeight: 500 }}>{b.title}</div>
                        <div style={{ fontSize: 12, color: "var(--color-text-secondary)" }}>{b.author}</div>
                      </div>
                      <Badge text="All Issued" type="overdue" />
                    </div>
                  ))}
              </div>
            </div>

            <div style={{ display: "flex", gap: 12, marginTop: 16 }}>
              <Btn onClick={() => setModal("issue")}>📤 Issue Book</Btn>
              <Btn variant="ghost" onClick={() => setModal("return")}>📥 Return Book</Btn>
            </div>
          </div>
        )}

        {/* BOOKS */}
        {tab === "books" && (
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.25rem" }}>
              <h2 style={{ margin: 0, fontSize: 22, fontWeight: 500 }}>Books Catalogue</h2>
              <Btn onClick={() => setModal("addBook")}>+ Add Book</Btn>
            </div>

            <div style={{ display: "flex", gap: 10, marginBottom: "1rem" }}>
              <div style={{ flex: 1 }}>
                <Input placeholder={`Search by ${searchType}…`} value={search} onChange={e => setSearch(e.target.value)} />
              </div>
              <Select value={searchType} onChange={e => setSearchType(e.target.value)} style={{ width: 140 }}>
                <option value="title">By Title</option>
                <option value="author">By Author</option>
                <option value="genre">By Genre</option>
              </Select>
            </div>

            <div style={{ background: "var(--color-background-primary)", border: "0.5px solid var(--color-border-tertiary)", borderRadius: "var(--border-radius-lg)", overflow: "hidden" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
                <thead>
                  <tr style={{ borderBottom: "0.5px solid var(--color-border-tertiary)" }}>
                    {["Title", "Author", "Genre", "ISBN", "Copies", "Available", "Action"].map(h => (
                      <th key={h} style={{ padding: "10px 16px", textAlign: "left", fontWeight: 500, fontSize: 12, color: "var(--color-text-secondary)" }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filteredBooks.length === 0 && (
                    <tr><td colSpan={7} style={{ padding: "2rem", textAlign: "center", color: "var(--color-text-secondary)" }}>No books found</td></tr>
                  )}
                  {filteredBooks.map(b => (
                    <tr key={b.id} style={{ borderBottom: "0.5px solid var(--color-border-tertiary)" }}>
                      <td style={{ padding: "12px 16px", fontWeight: 500 }}>{b.title}</td>
                      <td style={{ padding: "12px 16px", color: "var(--color-text-secondary)" }}>{b.author}</td>
                      <td style={{ padding: "12px 16px" }}><Badge text={b.genre} /></td>
                      <td style={{ padding: "12px 16px", fontFamily: "monospace", fontSize: 12, color: "var(--color-text-secondary)" }}>{b.isbn || "—"}</td>
                      <td style={{ padding: "12px 16px", textAlign: "center" }}>{b.copies}</td>
                      <td style={{ padding: "12px 16px", textAlign: "center" }}>
                        <Badge text={b.available > 0 ? `${b.available} avail.` : "None"} type={b.available > 0 ? "available" : "overdue"} />
                      </td>
                      <td style={{ padding: "12px 16px" }}>
                        <button onClick={() => deleteBook(b.id)} style={{ background: "none", border: "none", cursor: "pointer", color: "#A32D2D", fontSize: 13 }}>Delete</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* MEMBERS */}
        {tab === "members" && (
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.25rem" }}>
              <h2 style={{ margin: 0, fontSize: 22, fontWeight: 500 }}>Members</h2>
              <Btn onClick={() => setModal("addMember")}>+ Add Member</Btn>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 12 }}>
              {members.map((m, i) => {
                const active = records.filter(r => r.memberId === m.id && r.status === "issued").length;
                return (
                  <div key={m.id} style={{ background: "var(--color-background-primary)", border: "0.5px solid var(--color-border-tertiary)", borderRadius: "var(--border-radius-lg)", padding: "1.25rem" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 12 }}>
                      <Avatar name={m.name} colorIndex={i} />
                      <div>
                        <div style={{ fontWeight: 500, fontSize: 15 }}>{m.name}</div>
                        <div style={{ fontSize: 12, color: "var(--color-text-secondary)" }}>ID: {m.id}</div>
                      </div>
                    </div>
                    <div style={{ fontSize: 13, color: "var(--color-text-secondary)", display: "flex", flexDirection: "column", gap: 4, borderTop: "0.5px solid var(--color-border-tertiary)", paddingTop: 10 }}>
                      <div>✉️ {m.email}</div>
                      <div>📱 {m.phone}</div>
                      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 6 }}>
                        <span>Joined {m.joined}</span>
                        {active > 0 && <Badge text={`${active} book${active > 1 ? "s" : ""} issued`} type="issued" />}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* RECORDS */}
        {tab === "records" && (
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.25rem" }}>
              <h2 style={{ margin: 0, fontSize: 22, fontWeight: 500 }}>Borrowing Records</h2>
              <div style={{ display: "flex", gap: 8 }}>
                <Btn onClick={() => setModal("issue")}>📤 Issue Book</Btn>
                <Btn variant="ghost" onClick={() => setModal("return")}>📥 Return</Btn>
              </div>
            </div>
            <div style={{ background: "var(--color-background-primary)", border: "0.5px solid var(--color-border-tertiary)", borderRadius: "var(--border-radius-lg)", overflow: "hidden" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
                <thead>
                  <tr style={{ borderBottom: "0.5px solid var(--color-border-tertiary)" }}>
                    {["Record ID", "Book", "Member", "Issued", "Due", "Returned", "Status"].map(h => (
                      <th key={h} style={{ padding: "10px 16px", textAlign: "left", fontWeight: 500, fontSize: 12, color: "var(--color-text-secondary)" }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {records.length === 0 && (
                    <tr><td colSpan={7} style={{ padding: "2rem", textAlign: "center", color: "var(--color-text-secondary)" }}>No borrowing records yet</td></tr>
                  )}
                  {[...records].reverse().map(r => (
                    <tr key={r.id} style={{ borderBottom: "0.5px solid var(--color-border-tertiary)" }}>
                      <td style={{ padding: "12px 16px", fontFamily: "monospace", fontSize: 11, color: "var(--color-text-secondary)" }}>{r.id.slice(0, 10)}</td>
                      <td style={{ padding: "12px 16px", fontWeight: 500 }}>{r.bookTitle}</td>
                      <td style={{ padding: "12px 16px", color: "var(--color-text-secondary)" }}>{r.memberName}</td>
                      <td style={{ padding: "12px 16px" }}>{r.issueDate}</td>
                      <td style={{ padding: "12px 16px" }}>{r.dueDate}</td>
                      <td style={{ padding: "12px 16px" }}>{r.returnDate || "—"}</td>
                      <td style={{ padding: "12px 16px" }}>
                        <Badge text={r.status === "issued" ? "Issued" : "Returned"} type={r.status === "issued" ? "issued" : "returned"} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>

      {/* MODALS */}
      {modal === "addBook" && (
        <Modal title="Add New Book" onClose={() => setModal(null)}>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <Input label="Title *" placeholder="Book title" value={bookForm.title} onChange={e => setBookForm(p => ({ ...p, title: e.target.value }))} />
            <Input label="Author *" placeholder="Author name" value={bookForm.author} onChange={e => setBookForm(p => ({ ...p, author: e.target.value }))} />
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <Input label="Genre" placeholder="e.g. Fiction" value={bookForm.genre} onChange={e => setBookForm(p => ({ ...p, genre: e.target.value }))} />
              <Input label="Copies" type="number" min="1" value={bookForm.copies} onChange={e => setBookForm(p => ({ ...p, copies: e.target.value }))} />
            </div>
            <Input label="ISBN" placeholder="978-..." value={bookForm.isbn} onChange={e => setBookForm(p => ({ ...p, isbn: e.target.value }))} />
            <div style={{ display: "flex", gap: 10, marginTop: 8, justifyContent: "flex-end" }}>
              <Btn variant="ghost" onClick={() => setModal(null)}>Cancel</Btn>
              <Btn onClick={addBook}>Add Book</Btn>
            </div>
          </div>
        </Modal>
      )}

      {modal === "addMember" && (
        <Modal title="Add New Member" onClose={() => setModal(null)}>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <Input label="Full Name *" placeholder="Member name" value={memberForm.name} onChange={e => setMemberForm(p => ({ ...p, name: e.target.value }))} />
            <Input label="Email *" type="email" placeholder="email@example.com" value={memberForm.email} onChange={e => setMemberForm(p => ({ ...p, email: e.target.value }))} />
            <Input label="Phone" placeholder="Phone number" value={memberForm.phone} onChange={e => setMemberForm(p => ({ ...p, phone: e.target.value }))} />
            <div style={{ display: "flex", gap: 10, marginTop: 8, justifyContent: "flex-end" }}>
              <Btn variant="ghost" onClick={() => setModal(null)}>Cancel</Btn>
              <Btn onClick={addMember}>Add Member</Btn>
            </div>
          </div>
        </Modal>
      )}

      {modal === "issue" && (
        <Modal title="Issue a Book" onClose={() => setModal(null)}>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <Select label="Select Book" value={issueForm.bookId} onChange={e => setIssueForm(p => ({ ...p, bookId: e.target.value }))}>
              <option value="">— Choose a book —</option>
              {books.filter(b => b.available > 0).map(b => (
                <option key={b.id} value={b.id}>{b.title} ({b.available} available)</option>
              ))}
            </Select>
            <Select label="Select Member" value={issueForm.memberId} onChange={e => setIssueForm(p => ({ ...p, memberId: e.target.value }))}>
              <option value="">— Choose a member —</option>
              {members.map(m => <option key={m.id} value={m.id}>{m.name} ({m.id})</option>)}
            </Select>
            <div style={{ background: "var(--color-background-secondary)", borderRadius: "var(--border-radius-md)", padding: "10px 14px", fontSize: 13, color: "var(--color-text-secondary)" }}>
              📅 Issue date: {today()} · Due date: {dueDate()} (14 days)
            </div>
            <div style={{ display: "flex", gap: 10, marginTop: 8, justifyContent: "flex-end" }}>
              <Btn variant="ghost" onClick={() => setModal(null)}>Cancel</Btn>
              <Btn onClick={issueBook} disabled={!issueForm.bookId || !issueForm.memberId}>Issue Book</Btn>
            </div>
          </div>
        </Modal>
      )}

      {modal === "return" && (
        <Modal title="Return a Book" onClose={() => setModal(null)}>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <div style={{ background: "var(--color-background-secondary)", borderRadius: "var(--border-radius-lg)", overflow: "hidden" }}>
              {records.filter(r => r.status === "issued").length === 0
                ? <div style={{ padding: "1rem", color: "var(--color-text-secondary)", fontSize: 13 }}>No active issues to return.</div>
                : records.filter(r => r.status === "issued").map(r => (
                  <div key={r.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 14px", borderBottom: "0.5px solid var(--color-border-tertiary)" }}>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 500 }}>{r.bookTitle}</div>
                      <div style={{ fontSize: 12, color: "var(--color-text-secondary)" }}>{r.memberName} · Due {r.dueDate}</div>
                    </div>
                    <Btn variant="success" style={{ padding: "5px 14px", fontSize: 12 }} onClick={() => returnBook(r.id)}>Return</Btn>
                  </div>
                ))}
            </div>
            <div style={{ display: "flex", justifyContent: "flex-end" }}>
              <Btn variant="ghost" onClick={() => setModal(null)}>Close</Btn>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}