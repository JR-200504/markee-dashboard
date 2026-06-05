'use client';
import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import Link from 'next/link';

export default function AdminDashboard() {
  const [pendingSkills, setPendingSkills] = useState([]);
  const [selectedSkill, setSelectedSkill] = useState(null);

  useEffect(() => {
    fetchPendingSkills();
  }, []);

  async function fetchPendingSkills() {
    const { data, error } = await supabase
      .from('skill_library')
      .select('*')
      .eq('status', 'pending')
      .order('created_at', { ascending: true }); // Bài cũ duyệt trước

    if (!error) setPendingSkills(data);
  }

  // Hàm Duyệt bài (Đổi trạng thái sang approved)
  async function handleApprove(id) {
    const { error } = await supabase
      .from('skill_library')
      .update({ status: 'approved' })
      .eq('id', id);

    if (!error) {
      alert('👍 Đã duyệt thành công!');
      setSelectedSkill(null);
      fetchPendingSkills(); // Tải lại danh sách
    }
  }

  // Hàm Từ chối (Đổi trạng thái sang rejected hoặc xóa)
  async function handleReject(id) {
    const { error } = await supabase
      .from('skill_library')
      .update({ status: 'rejected' })
      .eq('id', id);

    if (!error) {
      alert('❌ Đã từ chối bài viết.');
      setSelectedSkill(null);
      fetchPendingSkills();
    }
  }

  return (
    <div className="min-h-screen bg-gray-100 text-gray-800 flex flex-col">
      <header className="bg-gray-900 text-white px-8 py-4 flex justify-between items-center shadow-md">
        <h1 className="text-xl font-bold border-l-4 border-emerald-400 pl-3">🛡️ Trung tâm Kiểm Duyệt Admin</h1>
        <Link href="/" className="text-sm bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-lg transition">
          ⬅️ Quay lại Thư viện User
        </Link>
      </header>

      <div className="flex-1 max-w-7xl w-full mx-auto p-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Bảng Danh sách hàng chờ bên trái */}
        <div className="lg:col-span-2 bg-white rounded-xl border shadow-sm overflow-hidden">
          <div className="p-4 bg-gray-50 border-b">
            <h2 className="font-bold text-gray-700">Hàng chờ phê duyệt ({pendingSkills.length} bài)</h2>
          </div>
          <div className="divide-y max-h-[75vh] overflow-y-auto">
            {pendingSkills.map((skill) => (
              <div 
                key={skill.id} 
                onClick={() => setSelectedSkill(skill)}
                className={`p-4 cursor-pointer transition flex justify-between items-center ${selectedSkill?.id === skill.id ? 'bg-indigo-50/70 border-l-4 border-indigo-600' : 'hover:bg-gray-50'}`}
              >
                <div className="space-y-1">
                  <h4 className="font-semibold text-gray-900 line-clamp-1">{skill.title}</h4>
                  <p className="text-xs text-gray-400">Gửi bởi: {skill.author_id}</p>
                </div>
                <span className="text-xs font-semibold bg-gray-100 text-gray-600 px-2 py-1 rounded">{skill.category}</span>
              </div>
            ))}
            {pendingSkills.length === 0 && <p className="p-8 text-center text-gray-400">Tuyệt vời! Không còn bài nào đang chờ duyệt.</p>}
          </div>
        </div>

        {/* Khung xem trước nội dung và nút duyệt bên phải */}
        <div className="bg-white rounded-xl border shadow-sm p-6 h-fit min-h-[50vh] flex flex-col justify-between">
          {selectedSkill ? (
            <div className="space-y-4 flex-1 flex flex-col justify-between">
              <div>
                <h3 className="text-lg font-bold text-gray-900">{selectedSkill.title}</h3>
                <div className="flex gap-2 my-2">
                  <span className="text-xs bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded">{selectedSkill.category}</span>
                  <span className="text-xs bg-amber-50 text-amber-600 px-2 py-0.5 rounded uppercase">{selectedSkill.skill_type}</span>
                </div>
                <label className="block text-xs font-bold uppercase text-gray-400 mt-4 mb-1">Nội dung đúc kết</label>
                <div className="bg-gray-900 text-gray-100 p-4 rounded-lg overflow-x-auto text-xs font-mono max-h-96 whitespace-pre-wrap">
                  {selectedSkill.markdown_content}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 mt-6">
                <button 
                  onClick={() => handleReject(selectedSkill.id)}
                  className="bg-rose-50 text-rose-600 hover:bg-rose-100 font-bold py-3 rounded-xl transition"
                >
                  Từ Chối ❌
                </button>
                <button 
                  onClick={() => handleApprove(selectedSkill.id)}
                  className="bg-emerald-600 text-white hover:bg-emerald-700 font-bold py-3 rounded-xl transition shadow-sm"
                >
                  Phê Duyệt 👍
                </button>
              </div>
            </div>
          ) : (
            <div className="text-center text-gray-400 my-auto py-10">
              👉 Hãy chọn một bài viết từ danh sách bên trái để thẩm định nội dung.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}