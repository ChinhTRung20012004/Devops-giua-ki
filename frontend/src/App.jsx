import { useEffect, useState } from 'react'
import { BrowserRouter, Link, Navigate, Route, Routes } from 'react-router-dom'
import './App.css'

const API_BASE_URL = 'http://localhost:3000'

function HomePage() {
  return (
    <main className="content">
      <section className="card">
        <h1>DevOps Product App</h1>
        <p>Ung dung demo gom frontend React, backend Express va MySQL.</p>
        <div className="actions">
          <a href="http://localhost:3000/health" target="_blank" rel="noreferrer">
            Kiem tra API /health
          </a>
          <Link to="/about">Xem trang thong tin ca nhan</Link>
        </div>
      </section>
    </main>
  )
}

function AboutPage() {
  const [students, setStudents] = useState([])
  const [form, setForm] = useState({
    name: '',
    studentId: '',
    className: '',
  })
  const [message, setMessage] = useState('')

  useEffect(() => {
    async function fetchStudents() {
      try {
        const response = await fetch(`${API_BASE_URL}/students`)
        if (!response.ok) {
          throw new Error('Khong the tai danh sach sinh vien')
        }
        const data = await response.json()
        setStudents(data)
      } catch (error) {
        setMessage('Khong tai duoc du lieu tu backend')
      }
    }

    fetchStudents()
  }, [])

  function handleChange(event) {
    const { name, value } = event.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  async function handleSubmit(event) {
    event.preventDefault()

    if (!form.name.trim() || !form.studentId.trim() || !form.className.trim()) {
      setMessage('Vui long nhap day du thong tin')
      return
    }

    try {
      const payload = {
        name: form.name.trim(),
        studentId: form.studentId.trim(),
        className: form.className.trim(),
      }

      const response = await fetch(`${API_BASE_URL}/students`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      })

      if (!response.ok) {
        throw new Error('Khong the them sinh vien')
      }

      const createdStudent = await response.json()
      setStudents((prev) => [...prev, createdStudent])
      setMessage('Them sinh vien thanh cong')

      setForm({
        name: '',
        studentId: '',
        className: '',
      })
    } catch (error) {
      setMessage('Them sinh vien that bai')
    }
  }

  return (
    <main className="content">
      <section className="card about-card">
        <h1>Thong Tin Ca Nhan</h1>
        <p>Ho ten sinh vien: Trung Van</p>
        <p>Ma so sinh vien: 2251220057</p>
        <p>Lop: 22CT2</p>

        <h2>Them Sinh Vien</h2>
        <form className="student-form" onSubmit={handleSubmit}>
          <label>
            Ho ten
            <input
              type="text"
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="Nhap ho ten"
            />
          </label>

          <label>
            Ma so sinh vien
            <input
              type="text"
              name="studentId"
              value={form.studentId}
              onChange={handleChange}
              placeholder="Nhap MSSV"
            />
          </label>

          <label>
            Lop
            <input
              type="text"
              name="className"
              value={form.className}
              onChange={handleChange}
              placeholder="Nhap lop"
            />
          </label>

          <button type="submit">Them sinh vien</button>
        </form>
        {message && <p>{message}</p>}

        <h2>Danh Sach Sinh Vien</h2>
        <ul className="student-list">
          {students.map((student) => (
            <li key={student.id}>
              <strong>{student.name}</strong>
              <span>MSSV: {student.studentId}</span>
              <span>Lop: {student.className}</span>
            </li>
          ))}
        </ul>
      </section>
    </main>
  )
}

function App() {
  return (
    <BrowserRouter>
      <div className="app-shell">
        <header className="top-nav">
          <Link to="/">Home</Link>
          <Link to="/about">About</Link>
        </header>

        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="*" element={<Navigate to="/about" replace />} />
        </Routes>
      </div>
    </BrowserRouter>
  )
}

export default App
