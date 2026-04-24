'use client'

import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

type Task = {
  id: string
  title: string
  status: 'todo' | 'inprogress' | 'done'
}

const columns = [
  { key: 'todo', label: '📋 To Do' },
  { key: 'inprogress', label: '⚙️ In Progress' },
  { key: 'done', label: '✅ Done' },
]

export default function Home() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [newTask, setNewTask] = useState('')

  useEffect(() => {
    fetchTasks()
  }, [])

  async function fetchTasks() {
    const { data } = await supabase.from('tasks').select('*')
    if (data) setTasks(data)
  }

  async function addTask() {
    if (!newTask.trim()) return
    await supabase.from('tasks').insert({ title: newTask, status: 'todo' })
    setNewTask('')
    fetchTasks()
  }

  async function moveTask(id: string, status: Task['status']) {
    await supabase.from('tasks').update({ status }).eq('id', id)
    fetchTasks()
  }

  async function deleteTask(id: string) {
    await supabase.from('tasks').delete().eq('id', id)
    fetchTasks()
  }

  return (
    <main className="min-h-screen bg-gray-100 p-8">
      <h1 className="text-3xl font-bold text-center mb-8">Task Board</h1>

      <div className="flex gap-2 justify-center mb-8">
        <input
          className="border rounded px-4 py-2 w-80"
          placeholder="Nový úkol..."
          value={newTask}
          onChange={e => setNewTask(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && addTask()}
        />
        <button
          className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
          onClick={addTask}
        >
          Přidat
        </button>
      </div>

      <div className="grid grid-cols-3 gap-6 max-w-5xl mx-auto">
        {columns.map(col => (
          <div key={col.key} className="bg-white rounded-xl shadow p-4">
            <h2 className="font-bold text-lg mb-4">{col.label}</h2>
            {tasks
              .filter(t => t.status === col.key)
              .map(task => (
                <div key={task.id} className="bg-gray-50 rounded p-3 mb-2">
                  <p className="mb-2">{task.title}</p>
                  <div className="flex gap-1 flex-wrap">
                    {col.key !== 'todo' && (
                      <button onClick={() => moveTask(task.id, 'todo')} className="text-xs bg-gray-200 rounded px-2 py-1">← To Do</button>
                    )}
                    {col.key !== 'inprogress' && (
                      <button onClick={() => moveTask(task.id, 'inprogress')} className="text-xs bg-yellow-200 rounded px-2 py-1">⚙️ Progress</button>
                    )}
                    {col.key !== 'done' && (
                      <button onClick={() => moveTask(task.id, 'done')} className="text-xs bg-green-200 rounded px-2 py-1">✅ Done</button>
                    )}
                    <button onClick={() => deleteTask(task.id)} className="text-xs bg-red-200 rounded px-2 py-1">🗑️</button>
                  </div>
                </div>
              ))}
          </div>
        ))}
      </div>
    </main>
  )
}