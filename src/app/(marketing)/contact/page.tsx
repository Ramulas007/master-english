'use client';

import * as React from 'react';
import { Mail, Phone, MapPin, Clock, Send, Check } from 'lucide-react';

export default function ContactPage() {
  const [formData, setFormData] = React.useState({
    name: '',
    contact: '',
    inquiryType: 'academic',
    message: '',
  });
  const [submitted, setSubmitted] = React.useState(false);
  const [ticketId, setTicketId] = React.useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.contact.trim() || !formData.message.trim()) {
      return;
    }
    const generatedId = 'MEA-' + Math.floor(100000 + Math.random() * 900000);
    setTicketId(generatedId);
    setSubmitted(true);
  };

  return (
    <div className="bg-white text-[#181818] py-16 sm:py-24 px-6">
      <div className="max-w-[1060px] mx-auto space-y-14">
        {/* Centered Talkee Header */}
        <div className="text-center space-y-4 max-w-[660px] mx-auto">
          <span className="inline-block px-3 py-1 rounded-full bg-[#BBF451] text-[#181818] text-[14px]">
            We are Here to Help
          </span>
          <h1 className="text-[40px] sm:text-[56px] font-semibold leading-[1.08] tracking-[-0.025em]">
            <span className="text-[#181818]">Contact </span>
            <span className="text-[#8E8E8E]">academic support</span>
          </h1>
          <p className="text-[17px] sm:text-[19px] text-[#8E8E8E] leading-[1.45]">
            Have a question about syllabus coverage, pass activation, or institutional licensing? Send us a message.
          </p>
        </div>

        {/* 2-Column Talkee Bento Contact Frame */}
        <div className="rounded-[24px] bg-[#F5F5F5] p-2">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-2 items-stretch">
            {/* Left Dark Contact Info Panel */}
            <div className="lg:col-span-5 rounded-[16px] bg-[#181818] text-white p-7 sm:p-9 flex flex-col justify-between gap-8">
              <div className="space-y-6">
                <div className="space-y-2">
                  <h2 className="text-[26px] font-semibold tracking-[-0.02em] text-white">
                    Direct Channels
                  </h2>
                  <p className="text-[14px] text-white/70 leading-relaxed">
                    Typical response time is under 24 hours during Bangladesh Standard Time operating hours.
                  </p>
                </div>

                <div className="space-y-4 pt-2">
                  <div className="flex items-start gap-3.5">
                    <div className="h-10 w-10 rounded-[12px] bg-[#BBF451] text-[#181818] flex items-center justify-center shrink-0">
                      <Mail className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="font-mono text-[11px] uppercase text-[#8E8E8E]">Email Support</p>
                      <p className="text-[15px] font-semibold text-white">
                        support@masterenglish.academy
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5">
                    <div className="h-10 w-10 rounded-[12px] bg-white/10 text-[#BBF451] flex items-center justify-center shrink-0">
                      <Phone className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="font-mono text-[11px] uppercase text-[#8E8E8E]">WhatsApp Helpline</p>
                      <p className="text-[15px] font-semibold text-white">+880 1700-000000</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5">
                    <div className="h-10 w-10 rounded-[12px] bg-white/10 text-[#BBF451] flex items-center justify-center shrink-0">
                      <Clock className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="font-mono text-[11px] uppercase text-[#8E8E8E]">Operating Hours</p>
                      <p className="text-[15px] font-semibold text-white">Sun – Thu, 9 AM – 8 PM BST</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5">
                    <div className="h-10 w-10 rounded-[12px] bg-white/10 text-[#BBF451] flex items-center justify-center shrink-0">
                      <MapPin className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="font-mono text-[11px] uppercase text-[#8E8E8E]">Academy Office</p>
                      <p className="text-[15px] font-semibold text-white">Dhaka, Bangladesh</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="rounded-[14px] bg-white/[0.07] p-4 text-[13px] text-white/75 leading-relaxed">
                For coaching center or college batch licensing, select <strong className="text-[#BBF451]">Institutional Licensing</strong> in the form.
              </div>
            </div>

            {/* Right Clean White Form Panel */}
            <div className="lg:col-span-7 rounded-[16px] bg-white p-7 sm:p-10">
              {submitted ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12 space-y-4 animate-in">
                  <div className="h-14 w-14 rounded-[16px] bg-[#BBF451] text-[#181818] flex items-center justify-center">
                    <Check className="h-7 w-7 stroke-[2.5]" />
                  </div>
                  <h3 className="text-[26px] font-semibold tracking-[-0.02em] text-[#181818]">
                    Message Received
                  </h3>
                  <p className="text-[15px] text-[#8E8E8E] max-w-md leading-relaxed">
                    Thank you, <span className="font-semibold text-[#181818]">{formData.name}</span>. Your ticket ID is{' '}
                    <span className="font-mono font-semibold text-[#007AFF]">{ticketId}</span>. Our academic team will respond shortly.
                  </p>
                  <div className="pt-3">
                    <button
                      type="button"
                      onClick={() => {
                        setSubmitted(false);
                        setFormData({ name: '', contact: '', inquiryType: 'academic', message: '' });
                      }}
                      className="h-[46px] px-6 rounded-[14px] bg-[#F5F5F5] hover:bg-[#EAEAEA] text-[#181818] text-[14px] font-semibold transition-colors cursor-pointer"
                    >
                      Send Another Message
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="space-y-1">
                    <h2 className="text-[24px] font-semibold tracking-[-0.02em] text-[#181818]">
                      Send an Inquiry
                    </h2>
                    <p className="text-[14px] text-[#8E8E8E]">
                      Fill out the details below and our support desk will get back to you.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label htmlFor="contact-name" className="block text-[13px] font-semibold text-[#181818]">
                        Full Name
                      </label>
                      <input
                        id="contact-name"
                        placeholder="e.g. Tanvir Hasan"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        required
                        className="w-full h-[48px] px-4 rounded-[12px] bg-[#F5F5F5] border border-transparent focus:border-[#007AFF] focus:bg-white text-[15px] text-[#181818] placeholder:text-[#8E8E8E] outline-none transition-colors"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label htmlFor="contact-info" className="block text-[13px] font-semibold text-[#181818]">
                        Email or Mobile Number
                      </label>
                      <input
                        id="contact-info"
                        placeholder="e.g. tanvir@example.com or 017..."
                        value={formData.contact}
                        onChange={(e) => setFormData({ ...formData, contact: e.target.value })}
                        required
                        className="w-full h-[48px] px-4 rounded-[12px] bg-[#F5F5F5] border border-transparent focus:border-[#007AFF] focus:bg-white text-[15px] text-[#181818] placeholder:text-[#8E8E8E] outline-none transition-colors"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="contact-category" className="block text-[13px] font-semibold text-[#181818]">
                      Inquiry Category
                    </label>
                    <select
                      id="contact-category"
                      value={formData.inquiryType}
                      onChange={(e) => setFormData({ ...formData, inquiryType: e.target.value })}
                      className="w-full h-[48px] px-4 rounded-[12px] bg-[#F5F5F5] border border-transparent focus:border-[#007AFF] focus:bg-white text-[15px] text-[#181818] outline-none transition-colors"
                    >
                      <option value="academic">Academic Content &amp; Question Clarification</option>
                      <option value="account">Account Access &amp; Pass Activation</option>
                      <option value="institutional">Institutional / Coaching Center Licensing</option>
                      <option value="feedback">Platform Suggestion &amp; Bug Report</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="contact-message" className="block text-[13px] font-semibold text-[#181818]">
                      Your Message
                    </label>
                    <textarea
                      id="contact-message"
                      placeholder="Describe your inquiry, question reference, or coaching requirements..."
                      rows={5}
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      required
                      className="w-full p-4 rounded-[12px] bg-[#F5F5F5] border border-transparent focus:border-[#007AFF] focus:bg-white text-[15px] text-[#181818] placeholder:text-[#8E8E8E] outline-none transition-colors resize-none"
                    />
                  </div>

                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-2 h-[52px] px-8 rounded-[16px] bg-[#007AFF] hover:bg-[#0061D6] text-white text-[15px] font-semibold transition-colors cursor-pointer w-full sm:w-auto"
                  >
                    <Send className="h-4 w-4" />
                    <span>Send Message</span>
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
