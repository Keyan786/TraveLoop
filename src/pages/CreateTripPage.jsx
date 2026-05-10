import { useState, useRef, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { ArrowLeft, X, MapPin, Calendar, FileText, IndianRupee, ImageIcon } from 'lucide-react';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import Logo from '../components/common/Logo';
import './CreateTripPage.css';

const API_URL = 'http://localhost:5000/api';

export default function CreateTripPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [formData, setFormData] = useState({
    name: '',
    destination: '',
    description: '',
    startDate: '',
    endDate: '',
    budget: '',
  });
  const [coverImage, setCoverImage] = useState(null);
  const [coverPreview, setCoverPreview] = useState(null);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [pageLoading, setPageLoading] = useState(isEdit);
  const [serverError, setServerError] = useState('');

  // If editing, load existing trip data
  useEffect(() => {
    if (!isEdit) return;
    const fetchTrip = async () => {
      try {
        const token = localStorage.getItem('traveloop_token');
        const res = await fetch(`${API_URL}/trips/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const data = await res.json();
          const t = data.trip;
          setFormData({
            name: t.name || '',
            destination: t.destination || '',
            description: t.description || '',
            startDate: t.startDate ? t.startDate.split('T')[0] : '',
            endDate: t.endDate ? t.endDate.split('T')[0] : '',
            budget: t.budget ? String(t.budget) : '',
          });
          if (t.coverImage) {
            setCoverPreview(`http://localhost:5000${t.coverImage}`);
          }
        } else {
          navigate('/trips');
        }
      } catch (err) {
        console.error('Load trip failed:', err);
        navigate('/trips');
      } finally {
        setPageLoading(false);
      }
    };
    fetchTrip();
  }, [id, isEdit, navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
    if (serverError) setServerError('');
  };

  const handleImageSelect = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setErrors((prev) => ({ ...prev, coverImage: 'Image must be under 5MB' }));
      return;
    }
    setCoverImage(file);
    setCoverPreview(URL.createObjectURL(file));
    setErrors((prev) => ({ ...prev, coverImage: '' }));
  };

  const removeImage = () => {
    setCoverImage(null);
    setCoverPreview(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = 'Give your trip a name!';
    if (formData.startDate && formData.endDate && formData.startDate > formData.endDate) {
      newErrors.endDate = 'End date must be after start date';
    }
    if (formData.budget && isNaN(formData.budget)) {
      newErrors.budget = 'Budget must be a number';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    setServerError('');

    try {
      const token = localStorage.getItem('traveloop_token');
      const data = new FormData();
      data.append('name', formData.name.trim());
      if (formData.destination) data.append('destination', formData.destination.trim());
      if (formData.description) data.append('description', formData.description.trim());
      if (formData.startDate) data.append('startDate', formData.startDate);
      if (formData.endDate) data.append('endDate', formData.endDate);
      if (formData.budget) data.append('budget', formData.budget);
      if (coverImage) data.append('coverImage', coverImage);

      const url = isEdit ? `${API_URL}/trips/${id}` : `${API_URL}/trips`;
      const method = isEdit ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { Authorization: `Bearer ${token}` },
        body: data,
      });

      const result = await res.json();
      if (!res.ok) throw new Error(result.message || `Failed to ${isEdit ? 'update' : 'create'} trip`);

      navigate(isEdit ? `/trips/${id}` : '/trips');
    } catch (err) {
      setServerError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (pageLoading) {
    return (
      <div className="create-trip-page">
        <div className="create-trip-page__header">
          <Link to="/trips" className="create-trip-page__back">
            <ArrowLeft size={20} /><span>Back</span>
          </Link>
          <Logo size="sm" />
        </div>
        <div className="create-trip-card">
          <div className="create-trip-card__top">
            <h1>Loading...</h1>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="create-trip-page">
      <div className="create-trip-page__header">
        <Link to={isEdit ? `/trips/${id}` : '/trips'} className="create-trip-page__back">
          <ArrowLeft size={20} />
          <span>{isEdit ? 'Back to Trip' : 'Back to Trips'}</span>
        </Link>
        <Logo size="sm" />
      </div>

      <div className="create-trip-card animate-fade-in-up">
        <div className="create-trip-card__top">
          <h1>{isEdit ? 'Edit Trip ✏️' : 'Plan a New Trip ✈️'}</h1>
          <p>{isEdit ? 'Update your trip details' : 'Fill in the details to start your adventure!'}</p>
        </div>

        <form className="create-trip-form" onSubmit={handleSubmit} noValidate>
          {/* Cover Image Upload */}
          <div className="create-trip-form__cover">
            <label className="create-trip-form__label">Cover Photo</label>
            {coverPreview ? (
              <div className="cover-preview">
                <img src={coverPreview} alt="Cover preview" />
                <button type="button" className="cover-preview__remove" onClick={removeImage}>
                  <X size={16} />
                </button>
              </div>
            ) : (
              <button type="button" className="cover-upload-btn" onClick={() => fileInputRef.current?.click()}>
                <ImageIcon size={32} />
                <span>Click to upload a cover photo</span>
                <span className="cover-upload-btn__hint">JPG, PNG or WebP • Max 5MB</span>
              </button>
            )}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              onChange={handleImageSelect}
              style={{ display: 'none' }}
            />
            {errors.coverImage && <p className="create-trip-form__field-error">{errors.coverImage}</p>}
          </div>

          <Input label="Trip Name" name="name" placeholder="e.g. Summer in Paris 🗼" value={formData.name} onChange={handleChange} error={errors.name} icon={<FileText size={18} />} required />
          <Input label="Destination" name="destination" placeholder="e.g. Paris, France" value={formData.destination} onChange={handleChange} error={errors.destination} icon={<MapPin size={18} />} />

          <div className="create-trip-form__row">
            <div className="create-trip-form__field">
              <label className="input-group__label" htmlFor="startDate">Start Date</label>
              <div className="input-group__wrapper">
                <span className="input-group__icon"><Calendar size={18} /></span>
                <input id="startDate" type="date" name="startDate" value={formData.startDate} onChange={handleChange} className="input-group__input input-group__input--with-icon" />
              </div>
            </div>
            <div className="create-trip-form__field">
              <label className="input-group__label" htmlFor="endDate">End Date</label>
              <div className="input-group__wrapper">
                <span className="input-group__icon"><Calendar size={18} /></span>
                <input id="endDate" type="date" name="endDate" value={formData.endDate} onChange={handleChange} className="input-group__input input-group__input--with-icon" />
              </div>
              {errors.endDate && <p className="create-trip-form__field-error">{errors.endDate}</p>}
            </div>
          </div>

          <Input label="Budget (₹)" name="budget" type="number" placeholder="e.g. 2,50,000" value={formData.budget} onChange={handleChange} error={errors.budget} icon={<IndianRupee size={18} />} />

          <div className="create-trip-form__field">
            <label className="input-group__label" htmlFor="description">Description</label>
            <textarea id="description" name="description" placeholder="What's this trip about? Any notes or ideas..." value={formData.description} onChange={handleChange} className="create-trip-form__textarea" rows={4} />
          </div>

          {serverError && <p className="create-trip-form__error">{serverError}</p>}

          <div className="create-trip-form__actions">
            <Button variant="secondary" onClick={() => navigate(isEdit ? `/trips/${id}` : '/trips')} type="button">Cancel</Button>
            <Button type="submit" variant="primary" size="lg" loading={loading}>
              {isEdit ? 'Save Changes ✅' : 'Create Trip 🎉'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
