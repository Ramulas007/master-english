'use client';

import * as React from 'react';
import { Mail, MapPin, Clock, Send, Check } from 'lucide-react';

export default function ContactPage() {
  const [formData, setFormData] = React.useState({
    name: '',
    contact: '',
    inquiryType: 'academic',
    message: '',
  });
  const [submitted, setSubmitted] = React.useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.contact.trim() || !formData.message.trim()) {
      return;
    }
    setSubmitted(true);
  };

  return (
    <div className="bg-white text-[#181818] max-md:bg-[#F7F5EF] max-md:text-[#14201B] py-16 sm:py-24 px-6 max-md:px-4 max-md:py-10">
      <div className="max-w-[1060px] mx-auto space-y-14">
        {/* Centered Talkee Header */}
        <div className="text-center space-y-4 max-w-[660px] mx-auto">
          <span className="inline-block px-3 py-1 rounded-full bg-[#BBF451] max-md:bg-[#B8E62E] text-[#181818] max-md:text-[#14201B] text-[14px]">
            We are Here to Help
          </span>
          <h1 className="text-[40px] sm:text-[56px] font-semibold leading-[1.08] tracking-[-0.025em] max-md:text-[34px]">
            <span className="text-[#181818] max-md:text-[#14201B]">Contact </span>
            <span className="text-[#8E8E8E] max-md:text-[#5C6B63]">academic support</span>
          </h1>
          <p className="text-[17px] sm:text-[19px] text-[#8E8E8E] max-md:text-[#5C6B63] leading-[1.45]">
            Have a question about syllabus coverage, pass activation, or institutional licensing? Send us a message.
          </p>
        </div>

        {/* 2-Column Talkee Bento Contact Frame */}
        <div className="rounded-[24px] bg-[#F5F5F5] p-2 max-md:bg-transparent max-md:p-0">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-2 items-stretch">
            {/* Left Dark Contact Info Panel */}
            <div className="lg:col-span-5 rounded-[16px] max-md:rounded-3xl bg-[#181818] max-md:bg-[#0B3D2E] text-white p-7 sm:p-9 flex flex-col justify-between gap-8 max-md:p-6 app-card-shadow">
              <div className="space-y-6">
                <div className="space-y-2">
                  <h2 className="text-[26px] font-semibold tracking-[-0.02em] text-white">
                    Direct Channels
                  </h2>
                  <p className="text-[14px] text-white/70 leading-relaxed">
                    Email is the way to reach us. The message form below is a
                    preview and does not send anything yet.
                  </p>
                </div>

                <div className="space-y-4 pt-2">
                  <div className="flex items-start gap-3.5">
                    <div className="h-10 w-10 rounded-[12px] bg-[#BBF451] max-md:bg-[#B8E62E] text-[#181818] max-md:text-[#14201B] flex items-center justify-center shrink-0">
                      <Mail className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="font-mono text-[11px] uppercase text-[#8E8E8E] max-md:text-white/55">Email Support</p>
                      <p className="break-all text-[15px] font-semibold text-white">
                        support@masterenglish.academy
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5">
                    <div className="h-10 w-10 rounded-[12px] bg-white/10 text-[#BBF451] max-md:text-[#B8E62E] flex items-center justify-center shrink-0">
                      <Clock className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="font-mono text-[11px] uppercase text-[#8E8E8E] max-md:text-white/55">Operating Hours</p>
                      <p className="text-[15px] font-semibold text-white">Sun – Thu, 9 AM – 8 PM BST</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5">
                    <div className="h-10 w-10 rounded-[12px] bg-white/10 text-[#BBF451] max-md:text-[#B8E62E] flex items-center justify-center shrink-0">
                      <MapPin className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="font-mono text-[11px] uppercase text-[#8E8E8E] max-md:text-white/55">Academy Office</p>
                      <p className="text-[15px] font-semibold text-white">Dhaka, Bangladesh</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="rounded-[14px] bg-white/[0.07] p-4 text-[13px] text-white/75 leading-relaxed">
                For coaching center or college batch licensing, select <strong className="text-[#BBF451] max-md:text-[#B8E62E]">Institutional Licensing</strong> in the form.
              </div>
            </div>

            {/* Right Clean White Form Panel */}
            <div className="lg:col-span-7 rounded-[16px] max-md:rounded-3xl bg-white p-7 sm:p-10 max-md:p-6 app-card-shadow">
              {submitted ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12 space-y-4 animate-in">
                  <div className="h-14 w-14 rounded-[16px] bg-[#BBF451] text-[#181818] flex items-center justify-center max-md:rounded-full max-md:bg-[#B8E62E] max-md:text-[#0B3D2E]">
                    <Check className="h-7 w-7 stroke-[2.5]" />
                  </div>
                  <h3 className="text-[26px] font-semibold tracking-[-0.02em] text-[#181818] max-md:text-[#14201B]">
                    Not sent — preview form
                  </h3>
                  <p className="text-[15px] text-[#8E8E8E] max-md:text-[#5C6B63] max-w-md leading-relaxed">
                    Thank you, <span className="font-semibold text-[#181818] max-md:text-[#14201B]">{formData.name}</span>. This form does not send
                    anything yet, so your message was not delivered. To reach
                    us, email{' '}
                    <a href="mailto:support@masterenglish.academy" className="font-semibold text-[#007AFF] max-md:text-[#0B7A55] underline">
                      support@masterenglish.academy
                    </a>
                    .
                  </p>
                  <div className="pt-3">
                    <button
                      type="button"
                      onClick={() => {
                        setSubmitted(false);
                        setFormData({ name: '', contact: '', inquiryType: 'academic', message: '' });
                      }}
                      className="h-[46px] px-6 rounded-[14px] bg-[#F5F5F5] hover:bg-[#EAEAEA] text-[#181818] text-[14px] font-semibold transition-colors cursor-pointer max-md:h-[52px] max-md:rounded-full max-md:bg-[#F7F5EF] max-md:text-[#0B3D2E]"
                    >
                      Send Another Message
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="space-y-1">
                    <h2 className="text-[24px] font-semibold tracking-[-0.02em] text-[#181818] max-md:text-[#14201B]">
                      Send an Inquiry
                    </h2>
                    <p className="text-[14px] text-[#8E8E8E] max-md:text-[#5C6B63]">
                      Fill out the details below. This form is a preview and
                      does not send — for a reply, email{' '}
                      <a href="mailto:support@masterenglish.academy" className="font-semibold text-[#007AFF] max-md:text-[#0B7A55] underline">
                        support@masterenglish.academy
                      </a>
                      .
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label htmlFor="contact-name" className="block text-[13px] font-semibold text-[#181818] max-md:text-[#14201B]">
                        Full Name
                      </label>
                      <input
                        id="contact-name"
                        placeholder="e.g. Tanvir Hasan"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        required
                        className="w-full h-[48px] px-4 rounded-[12px] bg-[#F5F5F5] border border-transparent focus:border-[#007AFF] focus:bg-white text-[15px] text-[#181818] placeholder:text-[#8E8E8E] outline-none transition-colors max-md:h-[54px] max-md:rounded-2xl max-md:bg-[#F7F5EF] max-md:text-[16px] max-md:text-[#14201B] max-md:placeholder:text-[#5C6B63] max-md:focus:border-[#0B7A55] max-md:user-invalid:border-rose-400"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label htmlFor="contact-info" className="block text-[13px] font-semibold text-[#181818] max-md:text-[#14201B]">
                        Email or Mobile Number
                      </label>
                      <input
                        id="contact-info"
                        placeholder="e.g. tanvir@example.com or 017..."
                        value={formData.contact}
                        onChange={(e) => setFormData({ ...formData, contact: e.target.value })}
                        required
                        className="w-full h-[48px] px-4 rounded-[12px] bg-[#F5F5F5] border border-transparent focus:border-[#007AFF] focus:bg-white text-[15px] text-[#181818] placeholder:text-[#8E8E8E] outline-none transition-colors max-md:h-[54px] max-md:rounded-2xl max-md:bg-[#F7F5EF] max-md:text-[16px] max-md:text-[#14201B] max-md:placeholder:text-[#5C6B63] max-md:focus:border-[#0B7A55] max-md:user-invalid:border-rose-400"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="contact-category" className="block text-[13px] font-semibold text-[#181818] max-md:text-[#14201B]">
                      Inquiry Category
                    </label>
                    <select
                      id="contact-category"
                      value={formData.inquiryType}
                      onChange={(e) => setFormData({ ...formData, inquiryType: e.target.value })}
                      className="w-full h-[48px] px-4 rounded-[12px] bg-[#F5F5F5] border border-transparent focus:border-[#007AFF] focus:bg-white text-[15px] text-[#181818] outline-none transition-colors max-md:h-[54px] max-md:rounded-2xl max-md:bg-[#F7F5EF] max-md:text-[16px] max-md:text-[#14201B] max-md:focus:border-[#0B7A55]"
                    >
                      <option value="academic">Academic Content &amp; Question Clarification</option>
                      <option value="account">Account Access &amp; Pass Activation</option>
                      <option value="institutional">Institutional / Coaching Center Licensing</option>
                      <option value="feedback">Platform Suggestion &amp; Bug Report</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="contact-message" className="block text-[13px] font-semibold text-[#181818] max-md:text-[#14201B]">
                      Your Message
                    </label>
                    <textarea
                      id="contact-message"
                      placeholder="Describe your inquiry, question reference, or coaching requirements..."
                      rows={5}
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      required
                      className="w-full p-4 rounded-[12px] bg-[#F5F5F5] border border-transparent focus:border-[#007AFF] focus:bg-white text-[15px] text-[#181818] placeholder:text-[#8E8E8E] outline-none transition-colors resize-none max-md:rounded-2xl max-md:bg-[#F7F5EF] max-md:text-[16px] max-md:text-[#14201B] max-md:placeholder:text-[#5C6B63] max-md:focus:border-[#0B7A55] max-md:user-invalid:border-rose-400"
                    />
                  </div>

                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-2 h-[52px] px-8 rounded-[16px] bg-[#007AFF] hover:bg-[#0061D6] max-md:hover:bg-[#0B3D2E] text-white text-[15px] font-semibold transition-colors cursor-pointer w-full sm:w-auto max-md:h-[58px] max-md:rounded-full max-md:bg-[#0B3D2E] max-md:text-[16px]"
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
