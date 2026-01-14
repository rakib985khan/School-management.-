import React, { useState, useEffect, useMemo } from 'react';
import { 
  GraduationCap, 
  LayoutDashboard, 
  Users, 
  Plus, 
  Search, 
  Edit2, 
  Trash2, 
  Phone, 
  MapPin,
  Menu,
  Eye,
  FileText
} from 'lucide-react';
import { DBHelper } from './services/dbHelper';
import { Student, StudentResult } from './types';
import StudentFormModal from './components/StudentFormModal';
import StudentDetailsModal from './components/StudentDetailsModal';
import ResultEntryModal from './components/ResultEntryModal';
import MarkSheetModal from './components/MarkSheetModal';

function App() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'students'>('dashboard');
  const [students, setStudents] = useState<Student[]>([]);
  
  // Modal States
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  const [isResultEntryOpen, setIsResultEntryOpen] = useState(false);
  const [isMarkSheetOpen, setIsMarkSheetOpen] = useState(false);
  
  // Selection States
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [currentResult, setCurrentResult] = useState<StudentResult | null>(null);
  
  const [searchTerm, setSearchTerm] = useState('');
  const [filterClass, setFilterClass] = useState<string>('all');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Initialize Data
  useEffect(() => {
    DBHelper.seedDatabase();
    refreshData();
  }, []);

  const refreshData = () => {
    setStudents(DBHelper.getAllStudents());
  };

  // CRUD Operations
  const handleAddStudent = (studentData: Omit<Student, 'id'>) => {
    DBHelper.addStudent(studentData);
    refreshData();
    setIsFormModalOpen(false);
  };

  const handleUpdateStudent = (studentData: Omit<Student, 'id'>) => {
    if (editingStudent) {
      DBHelper.updateStudent(editingStudent.id, studentData);
      refreshData();
      setEditingStudent(null);
      setIsFormModalOpen(false);
    }
  };

  const handleDeleteStudent = (e: React.MouseEvent, id: string) => {
    e.stopPropagation(); // Prevent row click
    if (window.confirm('Are you sure you want to delete this student record? This will also delete any associated results.')) {
      DBHelper.deleteStudent(id);
      refreshData();
    }
  };

  // Result Handling
  const handleResultAction = (e: React.MouseEvent, student: Student) => {
    e.stopPropagation();
    const result = DBHelper.getResultByStudentId(student.id);
    setSelectedStudent(student);
    if (result) {
      setCurrentResult(result);
      setIsMarkSheetOpen(true);
    } else {
      setCurrentResult(null);
      setIsResultEntryOpen(true);
    }
  };

  const handleSaveResult = (result: StudentResult) => {
    DBHelper.saveResult(result);
    setIsResultEntryOpen(false);
    // Automatically open the marksheet after saving
    setCurrentResult(result);
    setIsMarkSheetOpen(true);
  };

  const handleEditResult = () => {
    setIsMarkSheetOpen(false);
    setIsResultEntryOpen(true);
  };

  const openEditModal = (e: React.MouseEvent, student: Student) => {
    e.stopPropagation();
    setEditingStudent(student);
    setIsFormModalOpen(true);
  };

  const openAddModal = () => {
    setEditingStudent(null);
    setIsFormModalOpen(true);
  };

  const openDetailsModal = (student: Student) => {
    setSelectedStudent(student);
    setIsDetailsModalOpen(true);
  };

  // Filtering Logic
  const filteredStudents = useMemo(() => {
    return students.filter(student => {
      const matchesSearch = 
        student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        student.roll.includes(searchTerm);
      const matchesClass = filterClass === 'all' || student.grade === filterClass;
      return matchesSearch && matchesClass;
    });
  }, [students, searchTerm, filterClass]);

  // Dashboard Stats
  const stats = useMemo(() => {
    const total = students.length;
    const byClass = students.reduce((acc, curr) => {
      acc[curr.grade] = (acc[curr.grade] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    return { total, byClass };
  }, [students]);

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      
      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-20 lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed lg:static inset-y-0 left-0 z-30
        w-64 bg-slate-900 text-white transform transition-transform duration-200 ease-in-out
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        <div className="h-full flex flex-col">
          <div className="p-6 flex items-center gap-3 border-b border-slate-800">
            <div className="p-2 bg-indigo-600 rounded-lg">
              <GraduationCap size={24} className="text-white" />
            </div>
            <div>
              <h1 className="font-bold text-lg leading-tight">EduManager</h1>
              <p className="text-xs text-slate-400">School Admin</p>
            </div>
          </div>

          <nav className="flex-1 p-4 space-y-2">
            <button
              onClick={() => { setActiveTab('dashboard'); setIsSidebarOpen(false); }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${
                activeTab === 'dashboard' 
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-900/50' 
                  : 'text-slate-400 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <LayoutDashboard size={20} />
              <span className="font-medium">Dashboard</span>
            </button>
            <button
              onClick={() => { setActiveTab('students'); setIsSidebarOpen(false); }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${
                activeTab === 'students' 
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-900/50' 
                  : 'text-slate-400 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <Users size={20} />
              <span className="font-medium">Students</span>
            </button>
          </nav>

          <div className="p-4 border-t border-slate-800">
            <div className="bg-slate-800 rounded-xl p-4">
              <p className="text-xs text-slate-400 mb-1">Academic Year</p>
              <p className="text-sm font-semibold text-white">2023 - 2024</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-full overflow-hidden w-full">
        {/* Header */}
        <header className="bg-white border-b border-gray-200 h-16 flex items-center justify-between px-4 lg:px-8 shrink-0">
          <button 
            className="lg:hidden p-2 text-gray-600"
            onClick={() => setIsSidebarOpen(true)}
          >
            <Menu size={24} />
          </button>
          <div className="flex items-center gap-4 ml-auto">
            <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold text-sm">
              AD
            </div>
          </div>
        </header>

        {/* Scrollable Content Area */}
        <div className="flex-1 overflow-y-auto p-4 lg:p-8">
          
          {/* Dashboard View */}
          {activeTab === 'dashboard' && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-gray-800">Dashboard Overview</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                  <div className="flex items-center justify-between mb-4">
                    <div className="p-3 bg-blue-50 text-blue-600 rounded-lg">
                      <Users size={24} />
                    </div>
                    <span className="text-xs font-semibold text-green-600 bg-green-50 px-2 py-1 rounded-full">+2%</span>
                  </div>
                  <h3 className="text-gray-500 text-sm font-medium">Total Students</h3>
                  <p className="text-3xl font-bold text-gray-800 mt-1">{stats.total}</p>
                </div>

                {['6', '7', '8', '9', '10'].slice(0, 3).map((cls) => (
                   <div key={cls} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                   <div className="flex items-center justify-between mb-4">
                     <div className="p-3 bg-orange-50 text-orange-600 rounded-lg">
                       <GraduationCap size={24} />
                     </div>
                   </div>
                   <h3 className="text-gray-500 text-sm font-medium">Class {cls} Students</h3>
                   <p className="text-3xl font-bold text-gray-800 mt-1">{stats.byClass[cls] || 0}</p>
                 </div>
                ))}
              </div>

              {/* Quick Stats */}
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                <h3 className="text-lg font-bold text-gray-800 mb-4">Class Distribution</h3>
                <div className="space-y-4">
                  {['6', '7', '8', '9', '10'].map((cls) => {
                    const count = stats.byClass[cls] || 0;
                    const percentage = stats.total > 0 ? (count / stats.total) * 100 : 0;
                    return (
                      <div key={cls}>
                        <div className="flex justify-between text-sm mb-1">
                          <span className="font-medium text-gray-700">Class {cls}</span>
                          <span className="text-gray-500">{count} Students</span>
                        </div>
                        <div className="w-full bg-gray-100 rounded-full h-2">
                          <div 
                            className="bg-indigo-600 h-2 rounded-full transition-all duration-500" 
                            style={{ width: `${percentage}%` }}
                          ></div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Student List View */}
          {activeTab === 'students' && (
            <div className="h-full flex flex-col">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
                <div>
                  <h2 className="text-2xl font-bold text-gray-800">Student Records</h2>
                  <p className="text-sm text-gray-500 mt-1">Manage admissions and student details</p>
                </div>
                <button 
                  onClick={openAddModal}
                  className="flex items-center gap-2 bg-indigo-600 text-white px-5 py-2.5 rounded-xl hover:bg-indigo-700 transition-all shadow-md shadow-indigo-200"
                >
                  <Plus size={20} />
                  <span>Add Student</span>
                </button>
              </div>

              {/* Filters */}
              <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 mb-6 flex flex-col md:flex-row gap-4">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                  <input
                    type="text"
                    placeholder="Search by name or roll number..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                  />
                </div>
                <select 
                  value={filterClass}
                  onChange={(e) => setFilterClass(e.target.value)}
                  className="px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none bg-white min-w-[150px]"
                >
                  <option value="all">All Classes</option>
                  <option value="6">Class 6</option>
                  <option value="7">Class 7</option>
                  <option value="8">Class 8</option>
                  <option value="9">Class 9</option>
                  <option value="10">Class 10</option>
                </select>
              </div>

              {/* Table */}
              <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden flex-1">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-gray-50 border-b border-gray-200">
                        <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Student Info</th>
                        <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Academic</th>
                        <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Contact</th>
                        <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {filteredStudents.length > 0 ? (
                        filteredStudents.map((student) => (
                          <tr 
                            key={student.id} 
                            onClick={() => openDetailsModal(student)}
                            className="hover:bg-indigo-50/50 transition-colors cursor-pointer group"
                          >
                            <td className="px-6 py-4">
                              <div className="font-medium text-gray-900 group-hover:text-indigo-600 transition-colors">{student.name}</div>
                              <div className="text-sm text-gray-500">Roll: {student.roll}</div>
                            </td>
                            <td className="px-6 py-4">
                              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                                Class {student.grade}
                              </span>
                              <span className="ml-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                                Sec {student.section}
                              </span>
                            </td>
                            <td className="px-6 py-4">
                              <div className="flex items-center gap-2 text-sm text-gray-600">
                                <Phone size={14} />
                                {student.phone}
                              </div>
                            </td>
                            <td className="px-6 py-4 text-right">
                              <div className="flex justify-end gap-2">
                                {/* Result Button */}
                                <button
                                  onClick={(e) => handleResultAction(e, student)}
                                  className="p-2 text-purple-600 hover:bg-purple-50 rounded-lg transition-colors"
                                  title="Results"
                                >
                                  <FileText size={16} />
                                </button>
                                
                                <button 
                                  onClick={(e) => { e.stopPropagation(); openDetailsModal(student); }}
                                  className="p-2 text-gray-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                                  title="View Details"
                                >
                                  <Eye size={16} />
                                </button>
                                <button 
                                  onClick={(e) => openEditModal(e, student)}
                                  className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                  title="Edit"
                                >
                                  <Edit2 size={16} />
                                </button>
                                <button 
                                  onClick={(e) => handleDeleteStudent(e, student.id)}
                                  className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                  title="Delete"
                                >
                                  <Trash2 size={16} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={5} className="px-6 py-12 text-center text-gray-500">
                            <div className="flex flex-col items-center justify-center">
                              <Users size={48} className="text-gray-200 mb-3" />
                              <p className="text-lg font-medium text-gray-900">No students found</p>
                              <p className="text-sm text-gray-500">Try adjusting your search or add a new student.</p>
                            </div>
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Registration/Edit Form */}
      <StudentFormModal 
        isOpen={isFormModalOpen}
        onClose={() => setIsFormModalOpen(false)}
        onSubmit={editingStudent ? handleUpdateStudent : handleAddStudent}
        initialData={editingStudent}
      />

      {/* View Details Modal */}
      <StudentDetailsModal
        isOpen={isDetailsModalOpen}
        onClose={() => setIsDetailsModalOpen(false)}
        student={selectedStudent}
      />

      {/* Result Entry Modal */}
      <ResultEntryModal
        isOpen={isResultEntryOpen}
        onClose={() => setIsResultEntryOpen(false)}
        onSubmit={handleSaveResult}
        student={selectedStudent}
        initialResult={currentResult}
      />

      {/* Mark Sheet Modal */}
      <MarkSheetModal
        isOpen={isMarkSheetOpen}
        onClose={() => setIsMarkSheetOpen(false)}
        onEdit={handleEditResult}
        student={selectedStudent}
        result={currentResult}
      />
    </div>
  );
}

export default App;