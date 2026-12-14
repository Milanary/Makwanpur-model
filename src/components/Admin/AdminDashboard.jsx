import { useState, useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  MapPin, Upload, Plus, CheckCircle2, ChevronRight, Folder,
  FileVideo, FileText, FileImage, ArrowLeft, Settings, Check, Trash2,
  Edit, GripVertical, Lock, User, LogOut, Users
} from 'lucide-react';
import {
  fetchLocations,
  createLocation,
  uploadContent,
  createCategory,
  fetchGeneralCategories,
  fetchLocationCategories,
  fetchContent,
  deleteLocation,
  deleteContent,
  updateContent,
  reorderCategories,
  reorderContent,
  loginUser,
  fetchUsers,
  createUser,
  updateUserRole,
  deleteUser,
  deleteCategory
} from '../../utils/api';
import makwanpurData from '../../makwanpur.json';
import useDragReorder from './useDragReorder';
import { getStoredUser, saveStoredUser, clearStoredUser } from '../../utils/storedUser';

const AdminDashboard = () => {
  const mapContainerRef = useRef(null);
  const mapRef = useRef(null);

  const [currentUser, setCurrentUser] = useState(getStoredUser);
  const [loginUsername, setLoginUsername] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  const [locations, setLocations] = useState([]);
  const [generalCategories, setGeneralCategories] = useState([]);
  const [successMsg, setSuccessMsg] = useState('');

  const [viewState, setViewState] = useState('idle');

  const [clickCoords, setClickCoords] = useState(null);
  const [locationName, setLocationName] = useState('');

  const [selectedLocation, setSelectedLocation] = useState(null);
  const [locationCategories, setLocationCategories] = useState([]);
  const [customCategoryTitle, setCustomCategoryTitle] = useState('');

  const [selectedCategory, setSelectedCategory] = useState(null);
  const [contents, setContents] = useState([]);
  const [contentTitle, setContentTitle] = useState('');
  const [contentDesc, setContentDesc] = useState('');
  const [videoFile, setVideoFile] = useState(null);
  const [uploadType, setUploadType] = useState('video');

  const [editingContent, setEditingContent] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDesc, setEditDesc] = useState('');

  const [newGeneralCatTitle, setNewGeneralCatTitle] = useState('');

  const [userList, setUserList] = useState([]);
  const [newUsername, setNewUsername] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newRole, setNewRole] = useState('admin');

  const generalDrag = useDragReorder(generalCategories, setGeneralCategories, reorderCategories);
  const categoryDrag = useDragReorder(locationCategories, setLocationCategories, reorderCategories);
  const contentDrag = useDragReorder(contents, setContents, reorderContent);

  const showSuccess = (message) => {
    setSuccessMsg(message);
    setTimeout(() => setSuccessMsg(''), 3000);
  };

  useEffect(() => {
    if (!currentUser || currentUser.role === 'user' || !mapContainerRef.current) return;

    const map = L.map(mapContainerRef.current, {
      zoomControl: false,
      attributionControl: false,
      dragging: false,
      scrollWheelZoom: false,
      doubleClickZoom: false,
      boxZoom: false,
      keyboard: false,
    });
    mapRef.current = map;

    L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
      maxZoom: 19,
      attribution: 'Tiles &copy; Esri'
    }).addTo(map);

    const districtCoords = makwanpurData.geometry.type === 'Polygon'
      ? makwanpurData.geometry.coordinates[0].map(c => [c[1], c[0]])
      : makwanpurData.geometry.coordinates[0][0].map(c => [c[1], c[0]]);

    L.polyline(districtCoords, { color: '#ffffff', weight: 3.5, opacity: 0.8 }).addTo(map);
    map.fitBounds(L.latLngBounds(districtCoords));

    loadLocations();
    loadGeneralCategories();
    return () => map.remove();
  }, [currentUser]);

  useEffect(() => {
    if (!mapRef.current) return;
    const map = mapRef.current;

    const onMapClick = (e) => {
      const { lat, lng } = e.latlng;
      setClickCoords({ lat, lng });
      setViewState('create_location');
      setLocationName('');
    };

    map.on('click', onMapClick);
    return () => map.off('click', onMapClick);
  }, [locations]);

  useEffect(() => {
    if (!mapRef.current) return;
    const map = mapRef.current;

    map.eachLayer((layer) => {
      if (layer instanceof L.Marker) {
        map.removeLayer(layer);
      }
    });

    locations.forEach(loc => {
      const isSelected = selectedLocation?.id === loc.id;
      const icon = L.divIcon({
        className: 'custom-icon-wrapper',
        html: `
          <div class="flex items-center gap-2 pointer-events-none whitespace-nowrap">
            <div class="w-5 h-5 rounded-full border-2 border-white shadow-md transition-all ${isSelected ? 'bg-blue-600 scale-110 ring-2 ring-blue-200' : 'bg-blue-500'}"></div>
            <span class="text-[10px] font-black tracking-wide text-red-600 bg-white/95 px-2 py-0.5 rounded-lg shadow-sm border border-slate-200">${loc.name}</span>
          </div>
        `,
        iconSize: [180, 24],
        iconAnchor: [10, 12]
      });
      const marker = L.marker([loc.lat, loc.lng], { icon }).addTo(map);

      marker.on('click', (e) => {
        L.DomEvent.stopPropagation(e);
        setSelectedLocation(loc);
        setViewState('manage_location');
        setClickCoords(null);
        loadLocationCats(loc.id);
      });
    });

    if (viewState === 'create_location' && clickCoords) {
      const icon = L.divIcon({
        className: 'custom-icon-wrapper',
        html: '<div class="w-6 h-6 bg-rose-500 rounded-full border-2 border-white shadow-lg animate-bounce"></div>',
        iconSize: [24, 24],
        iconAnchor: [12, 12]
      });
      L.marker([clickCoords.lat, clickCoords.lng], { icon, zIndexOffset: 1000 }).addTo(map);
    }

  }, [locations, clickCoords, viewState, selectedLocation]);

  useEffect(() => {
    if (currentUser && currentUser.role === 'super_admin' && viewState === 'user_management') {
      loadUsers();
    }
  }, [currentUser, viewState]);

  const loadLocations = async () => {
    try {
      const data = await fetchLocations();
      setLocations(data || []);
    } catch (e) {
      console.error(e);
    }
  };

  const loadGeneralCategories = async () => {
    try {
      const data = await fetchGeneralCategories();
      setGeneralCategories(data || []);
    } catch (e) {
      console.error(e);
    }
  };

  const loadLocationCats = async (locId) => {
    try {
      const data = await fetchLocationCategories(locId);
      setLocationCategories(data || []);
    } catch (e) {
      console.error(e);
    }
  };

  const loadContent = async (catId) => {
    try {
      const data = await fetchContent(catId);
      setContents(data || []);
    } catch (e) {
      console.error(e);
    }
  };

  const loadUsers = async () => {
    try {
      const data = await fetchUsers();
      setUserList(data || []);
    } catch (e) {
      console.error(e);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError('');
    try {
      const user = await loginUser(loginUsername, loginPassword);
      if (user.role === 'user') {
        setLoginError('Access denied. Public users cannot access the administration panel.');
        return;
      }
      saveStoredUser(user);
      setCurrentUser(user);
      setViewState('idle');
    } catch (err) {
      setLoginError(err.message || 'Invalid credentials');
    }
  };

  const handleLogout = () => {
    clearStoredUser();
    setCurrentUser(null);
    setViewState('idle');
    setSelectedLocation(null);
    setSelectedCategory(null);
  };

  const handleAddUser = async (e) => {
    e.preventDefault();
    if (!newUsername || !newPassword) return;
    try {
      await createUser({ username: newUsername, password: newPassword, role: newRole });
      showSuccess(`User '${newUsername}' created successfully.`);
      setNewUsername('');
      setNewPassword('');
      setNewRole('admin');
      loadUsers();
    } catch (e) {
      console.error(e);
      alert("Error creating user.");
    }
  };

  const handleRoleChange = async (id, role) => {
    try {
      await updateUserRole(id, role);
      showSuccess("Role updated successfully.");
      loadUsers();
    } catch (e) {
      console.error(e);
      alert("Error changing user role.");
    }
  };

  const handleDeleteUser = async (id, username) => {
    if (username === currentUser.username) {
      alert("You cannot delete your own account.");
      return;
    }
    if (!window.confirm(`Are you sure you want to delete user '${username}'?`)) return;
    try {
      await deleteUser(id);
      showSuccess("User deleted successfully.");
      loadUsers();
    } catch (e) {
      console.error(e);
      alert("Error deleting user.");
    }
  };

  const handleCreateLocation = async (e) => {
    e.preventDefault();
    if (!clickCoords || !locationName) return;

    try {
      const newLoc = await createLocation({ name: locationName, lat: clickCoords.lat, lng: clickCoords.lng });
      showSuccess(`Location '${locationName}' created!`);
      loadLocations();
      setSelectedLocation(newLoc);
      setViewState('manage_location');
      setClickCoords(null);
      setLocationCategories([]);
    } catch (error) {
      console.error(error);
    }
  };

  const handleDeleteLocation = async (locId) => {
    if (!window.confirm("Are you sure you want to delete this location? This will delete all its categories and content!")) return;
    try {
      await deleteLocation(locId);
      showSuccess("Location deleted successfully!");
      setSelectedLocation(null);
      setViewState('idle');
      loadLocations();
    } catch (e) {
      console.error(e);
      alert("Error deleting location: " + e.message);
    }
  };

  const handleDeleteCategory = async (catId, title) => {
    if (!window.confirm(`Are you sure you want to delete category "${title}"? This will delete all contents inside it!`)) return;
    try {
      await deleteCategory(catId);
      showSuccess("Category deleted successfully!");
      if (selectedLocation) {
        loadLocationCats(selectedLocation.id);
      } else {
        loadGeneralCategories();
      }
    } catch (e) {
      console.error(e);
      alert("Error deleting category");
    }
  };

  const handleCreateGeneralCategory = async (e) => {
    e.preventDefault();
    if (!newGeneralCatTitle) return;

    try {
      await createCategory({ title: newGeneralCatTitle, is_general: true });
      showSuccess(`General Category '${newGeneralCatTitle}' created!`);
      setNewGeneralCatTitle('');
      loadGeneralCategories();
    } catch (error) {
      console.error(error);
    }
  };

  const handleAssignCategory = async (title) => {
    if (!selectedLocation) return;

    const exists = locationCategories.some(c => c.title.toLowerCase() === title.toLowerCase());
    if (exists) return;

    try {
      await createCategory({ location_id: selectedLocation.id, title, is_general: false });
      showSuccess(`Assigned Category '${title}'`);
      loadLocationCats(selectedLocation.id);
    } catch (error) {
      console.error(error);
    }
  };

  const handleCreateCustomCategory = async (e) => {
    e.preventDefault();
    if (!selectedLocation || !customCategoryTitle) return;

    try {
      await createCategory({ location_id: selectedLocation.id, title: customCategoryTitle, is_general: false });
      showSuccess(`Category '${customCategoryTitle}' created!`);
      setCustomCategoryTitle('');
      loadLocationCats(selectedLocation.id);
    } catch (error) {
      console.error(error);
    }
  };

  const handleUploadContent = async (e) => {
    e.preventDefault();
    if (!videoFile || !selectedCategory) return;

    const formData = new FormData();
    formData.append('category_id', selectedCategory.id);
    formData.append('title', contentTitle);
    formData.append('description', contentDesc);
    formData.append('type', uploadType);

    if (uploadType === 'gallery') {
      if (Array.isArray(videoFile)) {
        videoFile.forEach(file => formData.append('file', file));
      } else {
        formData.append('file', videoFile);
      }
    } else {
      formData.append('file', videoFile);
    }

    try {
      await uploadContent(formData);
      showSuccess(`${uploadType === 'video' ? 'Video' : uploadType === 'gallery' ? 'Gallery' : 'Document'} uploaded successfully!`);
      setContentTitle('');
      setContentDesc('');
      setVideoFile(null);
      loadContent(selectedCategory.id);
    } catch {
      alert("Error uploading file.");
    }
  };

  const handleDeleteContent = async (contentId) => {
    if (!window.confirm("Are you sure you want to delete this item?")) return;
    try {
      await deleteContent(contentId);
      showSuccess("Item deleted successfully!");
      loadContent(selectedCategory.id);
    } catch (e) {
      console.error(e);
      alert("Error deleting item");
    }
  };

  const handleUpdateContent = async (e) => {
    e.preventDefault();
    if (!editingContent || !editTitle) return;
    try {
      await updateContent(editingContent.id, { title: editTitle, description: editDesc });
      showSuccess("Item updated successfully!");
      setEditingContent(null);
      setEditTitle('');
      setEditDesc('');
      loadContent(selectedCategory.id);
    } catch (e) {
      console.error(e);
      alert("Error updating item");
    }
  };

  const renderRightPanel = () => {
    if (viewState === 'idle') {
      return (
        <div className="h-full flex flex-col items-center justify-center text-center text-slate-400 p-12">
          <MapPin size={48} className="mb-4 text-slate-200" />
          <h3 className="text-xl font-bold text-slate-900 mb-2">Network Control</h3>
          <p className="text-sm">Click an existing pin to manage its categories and media content, or click the map to add a new location.</p>
        </div>
      );
    }

    if (viewState === 'user_management') {
      return (
        <div className="p-8 h-full overflow-y-auto">
          <button onClick={() => setViewState('idle')} className="text-xs font-bold text-slate-400 uppercase flex items-center gap-2 mb-8 hover:text-slate-900">
            <ArrowLeft size={16} /> Back
          </button>
          <h2 className="text-2xl font-black text-slate-900 mb-2">User Accounts</h2>
          <p className="text-sm text-slate-500 mb-8 font-medium">Create and manage accounts for administrative coordinators and users.</p>

          <form onSubmit={handleAddUser} className="bg-slate-50 p-6 rounded-2xl border border-slate-100 mb-8 space-y-4">
            <h3 className="text-xs font-black text-slate-900 uppercase tracking-widest mb-2 flex items-center gap-2">
              <Plus size={14} className="text-indigo-600" /> Add New User
            </h3>
            <div className="space-y-3">
              <input
                type="text"
                value={newUsername}
                onChange={(e) => setNewUsername(e.target.value)}
                placeholder="Username"
                className="w-full bg-white border border-slate-200 text-slate-900 font-medium text-sm p-3 rounded-xl outline-none"
                required
              />
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Password"
                className="w-full bg-white border border-slate-200 text-slate-900 font-medium text-sm p-3 rounded-xl outline-none"
                required
              />
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5">Assigned Role</label>
                <select
                  value={newRole}
                  onChange={(e) => setNewRole(e.target.value)}
                  className="w-full bg-white border border-slate-200 text-slate-700 font-bold text-xs p-3 rounded-xl outline-none"
                >
                  <option value="super_admin">Super Admin</option>
                  <option value="admin">Content Admin</option>
                  <option value="user">Public User</option>
                </select>
              </div>
            </div>
            <button
              type="submit"
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-xl transition-all mt-2"
            >
              Create Account
            </button>
          </form>

          <div className="space-y-3">
            <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Registered Users</h3>
            {userList.map((usr) => (
              <div key={usr.id} className="bg-white border border-slate-200 p-4 rounded-xl flex flex-col gap-3 font-semibold text-slate-800">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <User size={16} className="text-slate-400" />
                    <span className="text-sm font-bold text-slate-800">{usr.username}</span>
                  </div>
                  <button
                    onClick={() => handleDeleteUser(usr.id, usr.username)}
                    disabled={usr.username === currentUser.username}
                    className="p-1 text-slate-400 hover:text-rose-600 disabled:opacity-30 transition-all"
                    title="Delete User"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>

                <div className="flex items-center justify-between border-t border-slate-50 pt-3">
                  <span className="text-[10px] text-slate-400 font-black uppercase tracking-wider">Role</span>
                  <select
                    value={usr.role}
                    onChange={(e) => handleRoleChange(usr.id, e.target.value)}
                    disabled={usr.username === currentUser.username}
                    className="bg-slate-50 border border-slate-200 text-slate-700 font-bold text-[10px] p-1.5 rounded-lg outline-none cursor-pointer"
                  >
                    <option value="super_admin">Super Admin</option>
                    <option value="admin">Content Admin</option>
                    <option value="user">Public User</option>
                  </select>
                </div>
              </div>
            ))}
          </div>
        </div>
      );
    }

    if (viewState === 'general_settings') {
      return (
        <div className="p-8 h-full overflow-y-auto">
          <button onClick={() => setViewState('idle')} className="text-xs font-bold text-slate-400 uppercase flex items-center gap-2 mb-8 hover:text-slate-900">
            <ArrowLeft size={16} /> Back
          </button>
          <h2 className="text-2xl font-black text-slate-900 mb-2">General Categories</h2>
          <p className="text-sm text-slate-500 mb-8 font-medium">Create categories that can be enabled across any location (e.g. Patient, Volunteer).</p>

          <form onSubmit={handleCreateGeneralCategory} className="bg-slate-50 p-6 rounded-2xl border border-slate-100 mb-8 space-y-4">
            <div>
              <label className="block text-xs font-black text-slate-900 uppercase tracking-widest mb-2">Category Name</label>
              <input
                type="text"
                value={newGeneralCatTitle}
                onChange={(e) => setNewGeneralCatTitle(e.target.value)}
                placeholder="e.g. Patient Care"
                className="w-full bg-white border border-slate-200 text-slate-900 font-medium text-sm p-3 rounded-xl outline-none"
              />
            </div>
            <button
              type="submit"
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-xl transition-all"
            >
              Add General Category
            </button>
          </form>

          <div className="space-y-2">
            <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-3">Existing General Categories (Drag to Reorder)</h3>
            {generalCategories.map((cat, idx) => (
              <div
                key={cat.id}
                {...generalDrag.dragProps(idx)}
                className={`bg-white border border-slate-200 p-4 rounded-xl flex items-center justify-between font-semibold text-slate-800 cursor-grab active:cursor-grabbing transition-all hover:border-indigo-400 hover:shadow-sm ${generalDrag.draggedIndex === idx ? 'opacity-40 border-dashed border-indigo-400 bg-slate-50' : ''}`}
              >
                <div className="flex items-center gap-3">
                  <Folder size={18} className="text-indigo-500 shrink-0" />
                  <span className="select-none">{cat.title}</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteCategory(cat.id, cat.title);
                    }}
                    className="p-1 text-slate-400 hover:text-rose-600 transition-all shrink-0"
                    title="Delete Category"
                  >
                    <Trash2 size={16} />
                  </button>
                  <GripVertical size={16} className="text-slate-300 group-hover:text-slate-500 shrink-0" />
                </div>
              </div>
            ))}
          </div>
        </div>
      );
    }

    if (viewState === 'create_location') {
      return (
        <div className="p-8 h-full overflow-y-auto">
          <button onClick={() => setViewState('idle')} className="text-xs font-bold text-slate-400 uppercase flex items-center gap-2 mb-8 hover:text-slate-900">
            <ArrowLeft size={16} /> Cancel
          </button>
          <h2 className="text-2xl font-black text-slate-900 mb-2">Add New Location</h2>
          <p className="text-sm text-slate-500 mb-8">Set the name for the coordinates you selected.</p>

          <form onSubmit={handleCreateLocation} className="space-y-6">
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 flex justify-between font-mono text-xs text-slate-600">
              <span>Lat: {clickCoords?.lat.toFixed(4)}</span>
              <span>Lng: {clickCoords?.lng.toFixed(4)}</span>
            </div>

            <div>
              <label className="block text-xs font-black text-slate-900 uppercase tracking-widest mb-2 font-semibold">Location Name</label>
              <input
                type="text"
                value={locationName}
                onChange={(e) => setLocationName(e.target.value)}
                placeholder="e.g., Hetauda Hospital"
                className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-500 text-slate-900 font-medium text-sm p-4 rounded-xl outline-none"
                autoFocus
              />
            </div>

            <button
              type="submit"
              disabled={!locationName}
              className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white font-bold py-4 rounded-xl shadow-lg transition-all"
            >
              Create Location
            </button>
          </form>
        </div>
      );
    }

    if (viewState === 'manage_location') {
      return (
        <div className="p-8 h-full overflow-y-auto">
          <button onClick={() => setViewState('idle')} className="text-xs font-bold text-slate-400 uppercase flex items-center gap-2 mb-8 hover:text-slate-900">
            <ArrowLeft size={16} /> Back to Overview
          </button>

          <div className="flex items-center justify-between gap-4 mb-8">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-indigo-100 text-indigo-600 rounded-2xl flex items-center justify-center shadow-sm">
                <MapPin size={24} />
              </div>
              <div>
                <h2 className="text-2xl font-black text-slate-900 leading-tight">{selectedLocation?.name}</h2>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Select Category to Manage Media</p>
              </div>
            </div>
            {currentUser.role === 'super_admin' && (
              <button
                onClick={() => handleDeleteLocation(selectedLocation?.id)}
                className="p-3 text-rose-600 hover:bg-rose-50 rounded-xl transition-all"
                title="Delete Location"
              >
                <Trash2 size={20} />
              </button>
            )}
          </div>

          <div className="space-y-3 mb-10">
            <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-3">Active Categories (Drag to Reorder)</h3>
            {locationCategories.length === 0 && <p className="text-sm text-slate-500 italic">No categories enabled for this location.</p>}
            {locationCategories.map((cat, idx) => (
              <div
                key={cat.id}
                {...categoryDrag.dragProps(idx)}
                className={`bg-white border border-slate-200 p-4 rounded-xl shadow-sm hover:border-indigo-500 hover:shadow-md transition-all flex items-center justify-between cursor-grab active:cursor-grabbing group ${categoryDrag.draggedIndex === idx ? 'opacity-40 border-dashed border-indigo-400 bg-slate-50' : ''}`}
              >
                <div
                  onClick={() => {
                    if (categoryDrag.draggedIndex !== null) return;
                    setSelectedCategory(cat);
                    setViewState('manage_category');
                    loadContent(cat.id);
                  }}
                  className="flex items-center gap-3 flex-grow select-none"
                >
                  <Folder className="text-indigo-400 shrink-0" size={20} />
                  <span className="font-bold text-slate-800">{cat.title}</span>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteCategory(cat.id, cat.title);
                    }}
                    className="p-1 text-slate-400 hover:text-rose-600 transition-all animate-fade-in"
                    title="Delete Category"
                  >
                    <Trash2 size={16} />
                  </button>
                  <GripVertical size={16} className="text-slate-300 group-hover:text-slate-500" />
                  <ChevronRight className="text-slate-300 group-hover:text-indigo-500" size={18} />
                </div>
              </div>
            ))}
          </div>

          <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100 mb-6">
            <h3 className="text-sm font-black text-slate-900 mb-4 flex items-center gap-2">
              <Plus size={16} className="text-indigo-500" /> Assign General Category
            </h3>
            <div className="flex flex-wrap gap-2">
              {generalCategories.map(cat => {
                const isAssigned = locationCategories.some(c => c.title.toLowerCase() === cat.title.toLowerCase());
                return (
                  <button
                    key={cat.id}
                    onClick={() => handleAssignCategory(cat.title)}
                    disabled={isAssigned}
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${isAssigned ? 'bg-indigo-50 text-indigo-400 border border-indigo-100' : 'bg-white hover:bg-slate-100 text-slate-700 border border-slate-200'}`}
                  >
                    {isAssigned && <Check size={12} />}
                    {cat.title}
                  </button>
                );
              })}
            </div>
          </div>

          <form onSubmit={handleCreateCustomCategory} className="bg-slate-50 p-6 rounded-2xl border border-slate-100">
            <h3 className="text-sm font-black text-slate-900 mb-4 flex items-center gap-2">
              <Plus size={16} className="text-indigo-500" /> Create Custom Category
            </h3>
            <div className="flex gap-3">
              <input
                type="text"
                value={customCategoryTitle}
                onChange={(e) => setCustomCategoryTitle(e.target.value)}
                placeholder="e.g. Local Outreach"
                className="flex-grow bg-white border border-slate-200 focus:border-indigo-500 text-slate-900 font-medium text-sm p-3 rounded-xl outline-none"
              />
              <button
                type="submit"
                disabled={!customCategoryTitle}
                className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white font-bold px-6 rounded-xl transition-all"
              >
                Create
              </button>
            </div>
          </form>
        </div>
      );
    }

    if (viewState === 'manage_category') {
      return (
        <div className="p-8 h-full overflow-y-auto">
          <button onClick={() => {
            setViewState('manage_location');
            setEditingContent(null);
          }} className="text-xs font-bold text-slate-400 uppercase flex items-center gap-2 mb-8 hover:text-slate-900">
            <ArrowLeft size={16} /> Back to {selectedLocation?.name}
          </button>

          <div className="flex items-center gap-4 mb-8">
            <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-2xl flex items-center justify-center shadow-sm">
              <Folder size={24} />
            </div>
            <div>
              <h2 className="text-2xl font-black text-slate-900">{selectedCategory?.title}</h2>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest font-black">Content Library</p>
            </div>
          </div>

          <div className="space-y-3 mb-10">
            {contents.length === 0 && <p className="text-sm text-slate-500 italic">No resources uploaded yet.</p>}
            {contents.map((content, idx) => (
              <div
                key={content.id}
                {...contentDrag.dragProps(idx)}
                className={`bg-white border border-slate-200 p-4 rounded-xl flex items-center justify-between gap-4 cursor-grab active:cursor-grabbing group transition-all hover:border-indigo-500 hover:shadow-sm ${contentDrag.draggedIndex === idx ? 'opacity-40 border-dashed border-indigo-400 bg-slate-50' : ''}`}
              >
                <div className="flex items-center gap-4 flex-grow min-w-0">
                  <div className="w-10 h-10 bg-slate-100 rounded-lg flex items-center justify-center text-slate-400 shrink-0">
                    {content.type === 'document' ? (
                      <FileText size={20} className="text-indigo-500" />
                    ) : content.type === 'gallery' ? (
                      <FileImage size={20} className="text-rose-500" />
                    ) : (
                      <FileVideo size={20} className="text-emerald-500" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1 select-none">
                    <h4 className="font-bold text-slate-800 text-sm leading-snug truncate">{content.title}</h4>
                    <p className="text-xs text-slate-500 truncate max-w-[140px]">{content.description}</p>
                    <span className="text-[9px] font-black uppercase text-slate-400 tracking-wider block mt-0.5">
                      {content.type === 'gallery' ? (
                        (() => {
                          try {
                            const parsed = JSON.parse(content.file_url);
                            return `gallery (${Array.isArray(parsed) ? parsed.length : 0} photos)`;
                          } catch {
                            return 'gallery';
                          }
                        })()
                      ) : content.type}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <GripVertical size={16} className="text-slate-300 group-hover:text-slate-500 mr-2" />

                  <div className="w-px h-4 bg-slate-200 mx-1" />

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setEditingContent(content);
                      setEditTitle(content.title);
                      setEditDesc(content.description || '');
                    }}
                    className="p-1 text-slate-400 hover:text-indigo-600 transition-all"
                    title="Edit Content"
                  >
                    <Edit size={16} />
                  </button>

                  {(currentUser.role === 'super_admin' || currentUser.role === 'admin') && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteContent(content.id);
                      }}
                      className="p-1 text-slate-400 hover:text-rose-600 transition-all"
                      title="Delete Content"
                    >
                      <Trash2 size={16} />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          {editingContent ? (
            <form onSubmit={handleUpdateContent} className="bg-indigo-50/50 p-6 rounded-2xl border border-indigo-100 space-y-4">
              <h3 className="text-sm font-black text-indigo-900 mb-4 flex items-center gap-2">
                <Edit size={16} className="text-indigo-500" /> Edit Details
              </h3>

              <input
                type="text"
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                placeholder="Title"
                className="w-full bg-white border border-slate-200 focus:border-indigo-500 text-slate-900 font-medium text-sm p-3 rounded-xl outline-none"
                required
              />

              <textarea
                value={editDesc}
                onChange={(e) => setEditDesc(e.target.value)}
                placeholder="Description"
                rows={2}
                className="w-full bg-white border border-slate-200 focus:border-indigo-500 text-slate-900 font-medium text-sm p-3 rounded-xl outline-none"
              />

              <div className="flex gap-2">
                <button
                  type="submit"
                  className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-xl text-sm transition-all"
                >
                  Save Changes
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEditingContent(null);
                    setEditTitle('');
                    setEditDesc('');
                  }}
                  className="flex-1 bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold py-3 rounded-xl text-sm transition-all"
                >
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleUploadContent} className="bg-slate-50 p-6 rounded-2xl border border-slate-100 space-y-4">
              <h3 className="text-sm font-black text-slate-900 mb-4 flex items-center gap-2">
                <Upload size={16} className="text-indigo-500" /> Upload New Resource
              </h3>

              <div className="flex p-1 bg-slate-200/60 rounded-xl mb-4">
                <button
                  type="button"
                  onClick={() => {
                    setUploadType('video');
                    setVideoFile(null);
                  }}
                  className={`flex-1 py-1.5 text-xs font-black rounded-lg transition-all ${uploadType === 'video' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-900'}`}
                >
                  Video
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setUploadType('gallery');
                    setVideoFile([]);
                  }}
                  className={`flex-1 py-1.5 text-xs font-black rounded-lg transition-all ${uploadType === 'gallery' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-900'}`}
                >
                  Gallery
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setUploadType('document');
                    setVideoFile(null);
                  }}
                  className={`flex-1 py-1.5 text-xs font-black rounded-lg transition-all ${uploadType === 'document' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-900'}`}
                >
                  Document
                </button>
              </div>

              <input
                type="text"
                value={contentTitle}
                onChange={(e) => setContentTitle(e.target.value)}
                placeholder={uploadType === 'video' ? "Video Title" : uploadType === 'gallery' ? "Gallery Title" : "Document Title"}
                className="w-full bg-white border border-slate-200 focus:border-indigo-500 text-slate-900 font-medium text-sm p-3 rounded-xl outline-none"
                required
              />

              <textarea
                value={contentDesc}
                onChange={(e) => setContentDesc(e.target.value)}
                placeholder="Description"
                rows={2}
                className="w-full bg-white border border-slate-200 focus:border-indigo-500 text-slate-900 font-medium text-sm p-3 rounded-xl outline-none"
              />

              <input
                type="file"
                accept={uploadType === 'video' ? "video/*" : uploadType === 'gallery' ? "image/*" : ".pdf,.doc,.docx,.xls,.xlsx,.txt"}
                multiple={uploadType === 'gallery'}
                onChange={(e) => setVideoFile(uploadType === 'gallery' ? Array.from(e.target.files) : e.target.files[0])}
                className="w-full text-sm text-slate-600 font-medium file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-black file:bg-indigo-100 file:text-indigo-700 hover:file:bg-indigo-200 cursor-pointer"
                required
              />

              <button
                type="submit"
                disabled={!videoFile || !contentTitle || (Array.isArray(videoFile) && videoFile.length === 0)}
                className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white font-bold py-3 rounded-xl transition-all"
              >
                Upload {uploadType === 'video' ? 'Video' : uploadType === 'gallery' ? 'Gallery' : 'Document'}
              </button>
            </form>
          )}
        </div>
      );
    }
  };

  if (!currentUser || currentUser.role === 'user') {
    return (
      <div className="w-full h-screen bg-slate-50 flex items-center justify-center p-6 font-sans">
        <div className="w-full max-w-md bg-white border border-slate-200 shadow-2xl rounded-[32px] p-8 space-y-6">
          <div className="flex flex-col items-center text-center space-y-3">
            <div className="w-16 h-16 bg-indigo-100 text-indigo-600 rounded-[22px] flex items-center justify-center shadow-inner">
              <Lock size={32} />
            </div>
            <div>
              <h1 className="text-2xl font-black text-slate-900 tracking-tight leading-none mb-1.5">PAHS Nepal</h1>
              <p className="text-xs font-black text-indigo-500 tracking-widest uppercase">Palliative Care CMS</p>
            </div>
          </div>

          {loginError && (
            <div className="p-4 bg-rose-50 border border-rose-100 rounded-2xl text-xs font-bold text-rose-600 leading-relaxed">
              {loginError}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div className="relative">
              <User size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={loginUsername}
                onChange={(e) => setLoginUsername(e.target.value)}
                placeholder="Username"
                className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-500 text-slate-900 font-semibold text-sm p-4 pl-12 rounded-2xl outline-none transition-all"
                required
              />
            </div>

            <div className="relative">
              <Lock size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="password"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="Password"
                className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-500 text-slate-900 font-semibold text-sm p-4 pl-12 rounded-2xl outline-none transition-all"
                required
              />
            </div>

            <button
              type="submit"
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 rounded-2xl shadow-lg transition-all"
            >
              Access Dashboard
            </button>
          </form>
          <div className="text-center">
            <a href="/" className="text-[10px] font-black uppercase text-slate-400 tracking-wider hover:text-indigo-600 transition-colors">
              Back to Map
            </a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-slate-50 w-full font-sans">
      <div className="w-64 bg-white border-r border-slate-200 flex flex-col p-6 shadow-sm z-20 justify-between">
        <div className="space-y-8">
          <div>
            <h1 className="text-xl font-black text-slate-900 tracking-tight uppercase leading-none mb-1">Admin Panel</h1>
            <p className="text-[9px] font-black text-blue-600 uppercase tracking-widest">Makwanpur Palliative</p>
          </div>

          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 flex flex-col gap-1">
            <span className="text-[10px] text-slate-400 font-black uppercase tracking-wider leading-none">Logged In</span>
            <span className="text-sm font-bold text-slate-900 leading-tight truncate">{currentUser.username}</span>
            <span className="text-[9px] font-black text-emerald-600 uppercase tracking-widest mt-1">
              {currentUser.role === 'super_admin' ? 'Super Admin' : 'Content Admin'}
            </span>
          </div>

          <div className="space-y-2">
            <button
              onClick={() => setViewState('idle')}
              className={`w-full flex items-center gap-3 text-xs font-black uppercase tracking-wider px-4 py-3.5 rounded-xl transition-all ${viewState === 'idle' || viewState === 'manage_location' || viewState === 'manage_category' || viewState === 'create_location' ? 'text-blue-600 bg-blue-50 border border-blue-100/50' : 'hover:bg-slate-50 text-slate-500 border border-transparent'}`}
            >
              <MapPin size={18} /> Manage Network
            </button>

            <button
              onClick={() => setViewState('general_settings')}
              className={`w-full flex items-center gap-3 text-xs font-black uppercase tracking-wider px-4 py-3.5 rounded-xl transition-all ${viewState === 'general_settings' ? 'text-blue-600 bg-blue-50 border border-blue-100/50' : 'hover:bg-slate-50 text-slate-500 border border-transparent'}`}
            >
              <Settings size={18} /> General Categories
            </button>

            {currentUser.role === 'super_admin' && (
              <button
                onClick={() => setViewState('user_management')}
                className={`w-full flex items-center gap-3 text-xs font-black uppercase tracking-wider px-4 py-3.5 rounded-xl transition-all ${viewState === 'user_management' ? 'text-blue-600 bg-blue-50 border border-blue-100/50' : 'hover:bg-slate-50 text-slate-500 border border-transparent'}`}
              >
                <Users size={18} /> User Accounts
              </button>
            )}
          </div>
        </div>

        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 text-xs font-black text-rose-600 uppercase tracking-wider hover:bg-rose-50 border border-transparent hover:border-rose-100 px-4 py-3.5 rounded-xl transition-all"
        >
          <LogOut size={18} /> Log Out
        </button>
      </div>

      <div className="flex-1 flex flex-col overflow-hidden relative">
        {successMsg && (
          <div className="absolute top-6 right-6 z-50 bg-slate-900 text-white px-6 py-3 rounded-2xl shadow-xl flex items-center gap-3 font-bold animate-fade-in">
            <CheckCircle2 size={20} className="text-emerald-400" /> {successMsg}
          </div>
        )}

        <div className="flex flex-1 h-full">
          <div className="w-2/3 h-full relative border-r border-slate-200">
            <div ref={mapContainerRef} className="absolute inset-0 z-0" />
          </div>
          <div className="w-1/3 bg-white shadow-[-10px_0_30px_rgba(0,0,0,0.02)] z-10">
            {renderRightPanel()}
          </div>
        </div>
      </div>
      <style dangerouslySetInnerHTML={{
        __html: `
        .leaflet-container { background: #0f172a !important; cursor: crosshair !important; }
        .custom-icon-wrapper { overflow: visible !important; }
      `}} />
    </div>
  );
};

export default AdminDashboard;
