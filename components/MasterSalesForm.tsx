import React, { useState } from 'react';
import { UserProfile, Gender, Language } from '../types';
import { User, MapPin, Briefcase, Calendar } from 'lucide-react';

interface MasterSalesFormProps {
  language: Language;
  onSubmit: (profile: UserProfile) => void;
  onCancel: () => void;
}

const MasterSalesForm: React.FC<MasterSalesFormProps> = ({ language, onSubmit, onCancel }) => {
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState<Gender>(Gender.MALE);
  const [city, setCity] = useState('');
  const [category, setCategory] = useState('');

  const t = {
    [Language.ENGLISH]: {
      title: "Profile Setup",
      subtitle: "Help the AI customize the negotiation for you.",
      name: "Name",
      age: "Age",
      gender: "Gender",
      city: "City",
      product: "Product Category",
      male: "Male",
      female: "Female",
      start: "Start Negotiation",
      back: "Back",
      phName: "Enter your name",
      phCity: "Enter your city",
      phys: "Physical Products",
      digi: "Digital Products"
    },
    [Language.INDONESIAN]: {
      title: "Pengaturan Profil",
      subtitle: "Bantu AI menyesuaikan negosiasi untuk Anda.",
      name: "Nama",
      age: "Usia",
      gender: "Gender",
      city: "Kota Tempat Tinggal",
      product: "Kategori Produk",
      male: "Pria",
      female: "Wanita",
      start: "Mulai Percakapan",
      back: "Kembali",
      phName: "Masukkan nama Anda",
      phCity: "Masukkan kota Anda",
      phys: "Produk Fisik",
      digi: "Produk Digital"
    }
  };

  const text = t[language];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !age || !city || !category) return;
    onSubmit({ name, age, gender, city, productCategory: category });
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-[#111b21] p-4 text-[#e9edef]">
      <div className="w-full max-w-md bg-[#202c33] rounded-xl shadow-lg p-6 border border-[#2a3942]">
        <h2 className="text-2xl font-bold text-[#00a884] mb-2 text-center">{text.title}</h2>
        <p className="text-[#8696a0] text-sm text-center mb-6">{text.subtitle}</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Name */}
          <div>
            <label className="block text-xs font-bold text-[#8696a0] uppercase mb-1">{text.name}</label>
            <div className="flex items-center bg-[#2a3942] rounded-lg px-3 py-2">
              <User className="w-5 h-5 text-[#8696a0] mr-2" />
              <input 
                type="text" 
                value={name} 
                onChange={e => setName(e.target.value)} 
                placeholder={text.phName}
                className="bg-transparent w-full focus:outline-none text-[#e9edef]"
                required
              />
            </div>
          </div>

          {/* Age & Gender */}
          <div className="flex gap-4">
            <div className="flex-1">
              <label className="block text-xs font-bold text-[#8696a0] uppercase mb-1">{text.age}</label>
              <div className="flex items-center bg-[#2a3942] rounded-lg px-3 py-2">
                <Calendar className="w-5 h-5 text-[#8696a0] mr-2" />
                <input 
                  type="number" 
                  value={age} 
                  onChange={e => setAge(e.target.value)} 
                  className="bg-transparent w-full focus:outline-none text-[#e9edef]"
                  required
                />
              </div>
            </div>
            <div className="flex-1">
              <label className="block text-xs font-bold text-[#8696a0] uppercase mb-1">{text.gender}</label>
              <select 
                value={gender} 
                onChange={e => setGender(e.target.value as Gender)}
                className="w-full bg-[#2a3942] rounded-lg px-3 py-2 text-[#e9edef] focus:outline-none appearance-none"
              >
                <option value={Gender.MALE}>{text.male}</option>
                <option value={Gender.FEMALE}>{text.female}</option>
              </select>
            </div>
          </div>

          {/* City */}
          <div>
            <label className="block text-xs font-bold text-[#8696a0] uppercase mb-1">{text.city}</label>
            <div className="flex items-center bg-[#2a3942] rounded-lg px-3 py-2">
              <MapPin className="w-5 h-5 text-[#8696a0] mr-2" />
              <input 
                type="text" 
                value={city} 
                onChange={e => setCity(e.target.value)} 
                placeholder={text.phCity}
                className="bg-transparent w-full focus:outline-none text-[#e9edef]"
                required
              />
            </div>
          </div>

          {/* Product Category */}
          <div>
            <label className="block text-xs font-bold text-[#8696a0] uppercase mb-1">{text.product}</label>
            <div className="relative">
              <Briefcase className="absolute left-3 top-2.5 w-5 h-5 text-[#8696a0]" />
              <select 
                value={category} 
                onChange={e => setCategory(e.target.value)}
                className="w-full bg-[#2a3942] rounded-lg pl-10 pr-3 py-2 text-[#e9edef] focus:outline-none appearance-none"
                required
              >
                <option value="" disabled>-- Select Product --</option>
                <optgroup label={text.phys}>
                  <option value="Skincare">Skincare</option>
                  <option value="Elektronik">Elektronik / Electronics</option>
                  <option value="Makanan">Makanan / Food</option>
                  <option value="Peralatan Rumah Tangga">Peralatan Rumah Tangga / Household</option>
                  <option value="Paket Wisata">Paket Wisata / Tour Package</option>
                </optgroup>
                <optgroup label={text.digi}>
                  <option value="Online Course">Course / Kelas Online</option>
                  <option value="Seminar">Seminar / Webinar</option>
                  <option value="Ebook">Ebook</option>
                  <option value="Jasa Professional">Jasa / Professional Services</option>
                </optgroup>
              </select>
            </div>
          </div>

          <div className="pt-4 flex flex-col gap-3">
            <button 
              type="submit"
              className="w-full bg-[#00a884] hover:bg-[#008f6f] text-white font-bold py-3 rounded-full transition-all shadow-lg"
            >
              {text.start}
            </button>
            <button 
              type="button"
              onClick={onCancel}
              className="w-full bg-transparent border border-[#2a3942] text-[#8696a0] hover:text-[#e9edef] font-bold py-2 rounded-full transition-all"
            >
              {text.back}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default MasterSalesForm;