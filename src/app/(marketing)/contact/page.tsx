'use client';

import * as React from 'react';
import {
  Mail,
  Phone,
  MapPin,
  Clock,
  Send,
  CheckCircle2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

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
    <div className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto space-y-12">
      {/* Header */}
      <div className="text-center space-y-3 max-w-2xl mx-auto">
        <Badge variant="secondary" className="text-xs font-bold uppercase tracking-wider text-primary">
          We are Here to Help
        </Badge>
        <h1 className="text-3xl sm:text-5xl font-black text-foreground tracking-tight">
          Contact Academic Support
        </h1>
        <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
          Have a question about our syllabus coverage, need help with your student account, or interested in institutional licensing? Send us a message.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* Contact Info Cards */}
        <div className="space-y-4">
          <Card className="p-5 space-y-3 bg-card border-border">
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
                <Mail className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Email Support</h3>
                <p className="text-sm font-semibold text-foreground">support@masterenglish.academy</p>
              </div>
            </div>
            <p className="text-xs text-muted-foreground">
              Direct inbox for student inquiries, bugs, and academic content clarification. Typical response time &lt; 24 hours.
            </p>
          </Card>

          <Card className="p-5 space-y-3 bg-card border-border">
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-lg bg-emerald-500/10 text-emerald-600 flex items-center justify-center shrink-0">
                <Phone className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">WhatsApp Helplines</h3>
                <p className="text-sm font-semibold text-foreground">+880 1700-000000</p>
              </div>
            </div>
            <p className="text-xs text-muted-foreground">
              Official WhatsApp desk for admission guidance, pass activation, and urgent access verification.
            </p>
          </Card>

          <Card className="p-5 space-y-3 bg-card border-border">
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-lg bg-amber-500/10 text-amber-600 flex items-center justify-center shrink-0">
                <Clock className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Operating Hours</h3>
                <p className="text-sm font-semibold text-foreground">Sun – Thu, 9 AM – 8 PM</p>
              </div>
            </div>
            <p className="text-xs text-muted-foreground">
              Bangladesh Standard Time (BST). Inquiries submitted over Friday and public holidays are answered next business morning.
            </p>
          </Card>

          <Card className="p-5 space-y-3 bg-card border-border">
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
                <MapPin className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Academy Office</h3>
                <p className="text-sm font-semibold text-foreground">Dhaka, Bangladesh</p>
              </div>
            </div>
            <p className="text-xs text-muted-foreground">
              Curriculum design center and administrative offices for Master English Academy.
            </p>
          </Card>
        </div>

        {/* Interactive Form */}
        <div className="lg:col-span-2">
          <Card className="p-7 sm:p-8 bg-card border-border">
            {submitted ? (
              <div className="text-center py-10 space-y-4 animate-in fade-in">
                <div className="h-14 w-14 rounded-2xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="h-8 w-8" />
                </div>
                <h3 className="text-2xl font-bold text-foreground">Message Received!</h3>
                <p className="text-sm text-muted-foreground max-w-md mx-auto">
                  Thank you, <span className="font-semibold text-foreground">{formData.name}</span>. Your ticket ID is{' '}
                  <span className="font-mono font-bold text-primary">{ticketId}</span>. Our academic team will respond to your contact details shortly.
                </p>
                <div className="pt-4">
                  <Button
                    variant="outline"
                    onClick={() => {
                      setSubmitted(false);
                      setFormData({ name: '', contact: '', inquiryType: 'academic', message: '' });
                    }}
                    className="font-semibold"
                  >
                    Send Another Message
                  </Button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="space-y-1">
                  <h2 className="text-xl font-bold text-foreground">Send an Inquiry</h2>
                  <p className="text-xs text-muted-foreground">
                    Fill out the details below and our team will get back to you.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-foreground">Full Name *</label>
                    <Input
                      placeholder="e.g. Tanvir Hasan"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      required
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-foreground">Email or Mobile Number *</label>
                    <Input
                      placeholder="e.g. tanvir@example.com or 017..."
                      value={formData.contact}
                      onChange={(e) => setFormData({ ...formData, contact: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-foreground">Inquiry Category</label>
                  <select
                    value={formData.inquiryType}
                    onChange={(e) => setFormData({ ...formData, inquiryType: e.target.value })}
                    className="w-full h-10 px-3 rounded-lg border border-input bg-background text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20"
                  >
                    <option value="academic">Academic Content & Question Clarification</option>
                    <option value="account">Account Access & Pass Activation</option>
                    <option value="institutional">Institutional / Coaching Center Licensing</option>
                    <option value="feedback">Platform Suggestion & Bug Report</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-foreground">Your Message *</label>
                  <Textarea
                    placeholder="Describe your inquiry, question reference, or coaching requirements..."
                    rows={5}
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    required
                  />
                </div>

                <Button type="submit" className="w-full sm:w-auto font-bold bg-primary hover:bg-primary/90 gap-2">
                  <Send className="h-4 w-4" />
                  <span>Send Message</span>
                </Button>
              </form>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
