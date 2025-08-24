import { http, HttpResponse } from 'msw';
import { db } from './db';
import { aiDriver } from '../ai/llm';
import type { Property, Lead, Visit } from '../features/core/types';

const delay = () => new Promise(resolve => setTimeout(resolve, Math.random() * 300 + 200));
const shouldFail = () => Math.random() < 0.05; // 5% failure rate

export const handlers = [
  // Auth endpoints
  http.post('/api/auth/login', async ({ request }) => {
    await delay();
    
    const { email, password } = await request.json() as { email: string; password: string };
    
    const user = db.users.find(u => u.email === email);
    if (!user || password !== 'demo123') {
      return HttpResponse.json({ error: 'Invalid credentials' }, { status: 401 });
    }

    return HttpResponse.json({ ok: true, user });
  }),

  // Properties endpoints
  http.get('/api/properties', async ({ request }) => {
    await delay();
    if (shouldFail()) {
      return HttpResponse.json({ error: 'Server error' }, { status: 500 });
    }

    const url = new URL(request.url);
    const city = url.searchParams.get('city');
    const status = url.searchParams.get('status');
    const type = url.searchParams.get('type');

    let filtered = [...db.properties];
    if (city) filtered = filtered.filter(p => p.address.city.toLowerCase().includes(city.toLowerCase()));
    if (status) filtered = filtered.filter(p => p.status === status);
    if (type) filtered = filtered.filter(p => p.type === type);

    return HttpResponse.json(filtered);
  }),

  http.get('/api/properties/:id', async ({ params }) => {
    await delay();
    const property = db.findById(db.properties, params.id as string);
    if (!property) {
      return HttpResponse.json({ error: 'Property not found' }, { status: 404 });
    }
    return HttpResponse.json(property);
  }),

  http.post('/api/properties', async ({ request }) => {
    await delay();
    if (shouldFail()) {
      return HttpResponse.json({ error: 'Failed to create property' }, { status: 500 });
    }

    const data = await request.json() as Omit<Property, 'id' | 'createdAt' | 'updatedAt'>;
    const property = db.create(db.properties, {
      ...data,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });

    return HttpResponse.json(property, { status: 201 });
  }),

  http.put('/api/properties/:id', async ({ params, request }) => {
    await delay();
    const updates = await request.json() as Partial<Property>;
    const updated = db.update(db.properties, params.id as string, updates);
    
    if (!updated) {
      return HttpResponse.json({ error: 'Property not found' }, { status: 404 });
    }

    return HttpResponse.json(updated);
  }),

  http.delete('/api/properties/:id', async ({ params }) => {
    await delay();
    const deleted = db.delete(db.properties, params.id as string);
    
    if (!deleted) {
      return HttpResponse.json({ error: 'Property not found' }, { status: 404 });
    }

    return HttpResponse.json({ success: true });
  }),

  // Leads endpoints
  http.get('/api/leads', async () => {
    await delay();
    if (shouldFail()) {
      return HttpResponse.json({ error: 'Server error' }, { status: 500 });
    }
    return HttpResponse.json(db.leads);
  }),

  http.get('/api/leads/:id', async ({ params }) => {
    await delay();
    const lead = db.findById(db.leads, params.id as string);
    if (!lead) {
      return HttpResponse.json({ error: 'Lead not found' }, { status: 404 });
    }
    return HttpResponse.json(lead);
  }),

  http.post('/api/leads', async ({ request }) => {
    await delay();
    if (shouldFail()) {
      return HttpResponse.json({ error: 'Failed to create lead' }, { status: 500 });
    }

    const data = await request.json() as Omit<Lead, 'id' | 'createdAt' | 'updatedAt'>;
    const lead = db.create(db.leads, {
      ...data,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });

    return HttpResponse.json(lead, { status: 201 });
  }),

  http.put('/api/leads/:id', async ({ params, request }) => {
    await delay();
    const updates = await request.json() as Partial<Lead>;
    const updated = db.update(db.leads, params.id as string, updates);
    
    if (!updated) {
      return HttpResponse.json({ error: 'Lead not found' }, { status: 404 });
    }

    return HttpResponse.json(updated);
  }),

  // Visits endpoints
  http.get('/api/visits', async ({ request }) => {
    await delay();
    const url = new URL(request.url);
    const from = url.searchParams.get('from');
    const to = url.searchParams.get('to');

    let visits = [...db.visits];
    if (from && to) {
      visits = visits.filter(v => v.when >= from && v.when <= to);
    }

    return HttpResponse.json(visits);
  }),

  http.post('/api/visits', async ({ request }) => {
    await delay();
    const data = await request.json() as Omit<Visit, 'id'>;
    
    // Check for conflicts
    const conflict = db.visits.find(v => 
      v.when === data.when && v.status === 'scheduled'
    );
    
    if (conflict) {
      return HttpResponse.json({ 
        error: 'Time slot conflict detected' 
      }, { status: 400 });
    }

    const visit = db.create(db.visits, data);
    return HttpResponse.json(visit, { status: 201 });
  }),

  http.put('/api/visits/:id', async ({ params, request }) => {
    await delay();
    const updates = await request.json() as Partial<Visit>;
    const updated = db.update(db.visits, params.id as string, updates);
    
    if (!updated) {
      return HttpResponse.json({ error: 'Visit not found' }, { status: 404 });
    }

    return HttpResponse.json(updated);
  }),

  // Publishing endpoints
  http.post('/api/publishing/queue', async ({ request }) => {
    await delay();
    const { propertyId, portals } = await request.json() as { 
      propertyId: string; 
      portals: string[] 
    };

    const publications = portals.map(portal => 
      db.create(db.publications, {
        propertyId,
        portal: portal as any,
        status: 'queued',
        updatedAt: new Date().toISOString(),
      })
    );

    return HttpResponse.json(publications);
  }),

  http.get('/api/publishing/status', async ({ request }) => {
    await delay();
    const url = new URL(request.url);
    const propertyId = url.searchParams.get('propertyId');
    
    if (!propertyId) {
      return HttpResponse.json({ error: 'Property ID required' }, { status: 400 });
    }

    const publications = db.publications.filter(p => p.propertyId === propertyId);
    
    // Simulate progress updates
    publications.forEach(pub => {
      if (pub.status === 'queued') {
        pub.status = 'publishing';
      } else if (pub.status === 'publishing') {
        if (Math.random() < 0.1) { // 10% chance of error
          pub.status = 'error';
          pub.message = 'Portal connection failed';
        } else {
          pub.status = 'published';
          pub.url = `https://${pub.portal.toLowerCase()}.com/property/${pub.propertyId}`;
        }
        pub.updatedAt = new Date().toISOString();
      }
    });

    return HttpResponse.json(publications);
  }),

  // AI endpoints
  http.post('/api/ai/match', async ({ request }) => {
    await delay();
    const { leadId } = await request.json() as { leadId: string };
    
    const lead = db.findById(db.leads, leadId);
    if (!lead) {
      return HttpResponse.json({ error: 'Lead not found' }, { status: 404 });
    }

    const activeProperties = db.properties.filter(p => p.status === 'active');
    const results = await aiDriver.matchLeadToProperties(lead, activeProperties);
    
    return HttpResponse.json(results);
  }),

  http.post('/api/ai/valuation', async ({ request }) => {
    await delay();
    const input = await request.json();
    const result = await aiDriver.estimatePrice(input);
    return HttpResponse.json(result);
  }),

  http.post('/api/ai/marketing', async ({ request }) => {
    await delay();
    const { propertyId, type, style, context } = await request.json() as {
      propertyId?: string;
      type: 'ad' | 'email' | 'reel';
      style?: string;
      context?: any;
    };

    let result: any = {};

    if (type === 'ad' && propertyId && style) {
      const property = db.findById(db.properties, propertyId);
      if (property) {
        result.ad = await aiDriver.writeAd(property, style as any);
      }
    } else if (type === 'email' && context) {
      result.email = await aiDriver.writeEmail(context);
    } else if (type === 'reel' && propertyId) {
      const property = db.findById(db.properties, propertyId);
      if (property) {
        result.reel = await aiDriver.writeReelScript(property, context?.seconds || 30);
      }
    }

    return HttpResponse.json(result);
  }),

  // Analytics endpoints
  http.get('/api/analytics/kpis', async () => {
    await delay();
    
    const activeProperties = db.properties.filter(p => p.status === 'active').length;
    const newLeads = db.leads.filter(l => 
      l.stage === 'new' && 
      new Date(l.createdAt) > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
    ).length;
    const visitsThisWeek = db.visits.filter(v => 
      new Date(v.when) > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
    ).length;
    const wonLeads = db.leads.filter(l => l.stage === 'won').length;
    const totalLeads = db.leads.length;
    const conversionRate = totalLeads > 0 ? (wonLeads / totalLeads) * 100 : 0;

    return HttpResponse.json({
      activeProperties,
      newLeads,
      visitsThisWeek,
      conversionRate: Math.round(conversionRate * 10) / 10,
    });
  }),

  http.get('/api/analytics/funnel', async () => {
    await delay();
    
    const funnel = [
      { stage: 'New', count: db.leads.filter(l => l.stage === 'new').length },
      { stage: 'Qualified', count: db.leads.filter(l => l.stage === 'qualified').length },
      { stage: 'Visiting', count: db.leads.filter(l => l.stage === 'visiting').length },
      { stage: 'Offer', count: db.leads.filter(l => l.stage === 'offer').length },
      { stage: 'Won', count: db.leads.filter(l => l.stage === 'won').length },
    ];

    return HttpResponse.json(funnel);
  }),
];