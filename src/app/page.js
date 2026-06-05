'use client';
import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import Link from 'next/link';

export default function UserDashboard() {
  const [skills, setSkills] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [skillType, setSkillType] = useState('All');

  useEffect(() => {
    fetchApprovedSkills();
  }, []);

  async function fetchApprovedSkills() {
    const { data, error } = await supabase
      .from('skill_library')
      .select('*')
      .eq('status', 'approved')
      .order('created_at', { ascending: false });

    if (!error) setSkills(data);
  }

  // Hàm tải file Markdown (.md) về máy
  const downloadMarkdown = (title, content) => {
    const blob = new Blob([content], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${title.toLowerCase().replace(/\s+/g, '-')}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Hàm Lọc dữ liệu
  const filteredSkills = skills.filter(skill => {
    const matchesSearch = skill.title.toLowerCase().includes(search.toLowerCase()) || 
                          skill.markdown_content.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = category === 'All' || skill.category === category;
    const matchesType = skillType === 'All' || skill.skill_type === skillType;
    return matchesSearch && matchesCategory && matchesType;
  });

  return (
    <div className="min-h-screen bg-gray-50 text-gray-800">
      {/* Header */}
      <header className="bg-white border-b px-8 py-4 flex justify-between items-center sticky top-0 z-10 shadow-sm">
        <h1 className="text-xl font-bold text-indigo-600">🚀 Markee AI Skill Library</h1>
        <Link href="/admin" className="text-sm bg-gray-800 text-white px-4 py-2 rounded-lg hover:bg-gray-700 transition">
          Vào trang Admin 🛠️
        </Link>
      </header>

      <div className="max-w-7xl mx-auto p-8 grid grid-cols-1 md:grid-cols-4 gap-8">
        {/* Sidebar Bộ lọc */}
        <div className="bg-white p-6 rounded-xl border h-fit space-y-6">
          <div>
            <label className="block text-sm font-semibold mb-2">Danh mục (Category)</label>
            <select className="w-full border rounded-lg p-2 bg-gray-50" value={category} onChange={(e) => setCategory(e.target.value)}>
              <option value="All">Tất cả danh mục</option>
              <option value="Marketing">Marketing</option>
              <option value="Dev + DevOps">Dev + DevOps</option>
              <option value="Sales">Sales</option>
              <option value="AI Team">AI Team</option>
              <option value="SI Delivery">SI Delivery</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold mb-2">Loại định dạng (Type)</label>
            <select className="w-full border rounded-lg p-2 bg-gray-50" value={skillType} onChange={(e) => setSkillType(e.target.value)}>
              <option value="All">Tất cả các loại</option>
              <option value="workflow">Workflow</option>
              <option value="architecture">Architecture</option>
              <option value="prompt">Prompt</option>
              <option value="debugging">Debugging</option>
              <option value="automation">Automation</option>
              <option value="SOP">SOP</option>
              <option value="framework">Framework</option>
            </select>
          </div>
        </div>

        {/* Danh sách bài viết bên phải */}
        <div className="md:col-span-3 space-y-6">
          <input 
            type="text" 
            placeholder="Tìm kiếm nhanh tiêu đề hoặc từ khóa nội dung..." 
            className="w-full p-3 border rounded-xl shadow-sm bg-white outline-none focus:border-indigo-500"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <div className="grid grid-cols-1 gap-6">
            {filteredSkills.map((skill) => (
              <div key={skill.id} className="bg-white p-6 rounded-xl border shadow-sm space-y-4 hover:shadow-md transition">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-lg font-bold text-gray-900">{skill.title}</h3>
                    <p className="text-xs text-gray-400 mt-1">Đăng bởi: {skill.author_id} • {new Date(skill.created_at).toLocaleDateString()}</p>
                  </div>
                  <div className="flex gap-2">
                    <span className="text-xs font-semibold bg-indigo-50 text-indigo-600 px-2.5 py-1 rounded-full">{skill.category}</span>
                    <span className="text-xs font-semibold bg-amber-50 text-amber-600 px-2.5 py-1 rounded-full uppercase">{skill.skill_type}</span>
                  </div>
                </div>

                {/* Khung nội dung hiển thị text/code */}
                <div className="bg-gray-900 text-gray-100 p-4 rounded-lg overflow-x-auto max-h-60 text-sm font-mono whitespace-pre-wrap">
                  {skill.markdown_content}
                </div>

                {/* Các nút hành động */}
                <div className="flex justify-end gap-3 text-sm">
                  <button 
                    onClick={() => {
                      navigator.clipboard.writeText(skill.markdown_content);
                      alert('📋 Đã sao chép nội dung vào Clipboard!');
                    }}
                    className="border text-gray-600 font-medium px-4 py-2 rounded-lg hover:bg-gray-50"
                  >
                    Copy Nội dung
                  </button>
                  <button 
                    onClick={() => downloadMarkdown(skill.title, skill.markdown_content)}
                    className="bg-indigo-600 text-white font-medium px-4 py-2 rounded-lg hover:bg-indigo-700"
                  >
                    Tải File .MD ⬇️
                  </button>
                </div>
              </div>
            ))}
            {filteredSkills.length === 0 && <p className="text-center text-gray-400 py-10">Không tìm thấy Skill phù hợp nào.</p>}
          </div>
        </div>
      </div>
    </div>
  );
}