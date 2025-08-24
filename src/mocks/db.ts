import { nanoid } from 'nanoid';
import type { Property, Lead, Visit, Publication, User, Contract } from '../features/core/types';

// In-memory database
class MockDatabase {
  properties: Property[] = [];
  leads: Lead[] = [];
  visits: Visit[] = [];
  publications: Publication[] = [];
  users: User[] = [];
  contracts: Contract[] = [];
  aiTemplates: Record<string, string> = {};

  constructor() {
    this.seedData();
  }

  private seedData() {
    // Sample users
    this.users = [
      {
        id: 'user-1',
        name: 'Admin User',
        email: 'admin@inmoflow.com',
        role: 'admin',
      },
      {
        id: 'user-2',
        name: 'Agent Smith',
        email: 'agent@inmoflow.com',
        role: 'agent',
      },
    ];

    // Sample properties
    this.properties = [
      {
        id: nanoid(),
        ref: 'REF-2024-001',
        title: 'Modern Apartment in City Center',
        description: 'Beautiful apartment with great views',
        price: 350000,
        currency: 'EUR',
        status: 'active',
        type: 'flat',
        address: {
          street: 'Gran Via 123',
          city: 'Madrid',
          state: 'Madrid',
          zip: '28013',
          country: 'Spain',
          lat: 40.4168,
          lng: -3.7038,
        },
        features: {
          rooms: 3,
          baths: 2,
          area: 95,
          floor: 5,
          hasElevator: true,
          hasBalcony: true,
          heating: 'central',
          parking: true,
          year: 2020,
          energyLabel: 'B',
        },
        media: [
          {
            id: nanoid(),
            url: 'https://images.pexels.com/photos/1643383/pexels-photo-1643383.jpeg',
            kind: 'photo',
            w: 1200,
            h: 800,
          },
        ],
        tags: ['downtown', 'modern', 'parking'],
        createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date().toISOString(),
      },
      {
        id: nanoid(),
        ref: 'REF-2024-002',
        title: 'Luxury Villa with Pool',
        description: 'Stunning villa perfect for families',
        price: 750000,
        currency: 'EUR',
        status: 'active',
        type: 'house',
        address: {
          street: 'Paseo de la Castellana 456',
          city: 'Madrid',
          state: 'Madrid',
          zip: '28046',
          country: 'Spain',
          lat: 40.4378,
          lng: -3.6969,
        },
        features: {
          rooms: 5,
          baths: 3,
          area: 280,
          hasElevator: false,
          hasBalcony: true,
          heating: 'central',
          parking: true,
          year: 2018,
          energyLabel: 'A',
        },
        media: [
          {
            id: nanoid(),
            url: 'https://images.pexels.com/photos/1396122/pexels-photo-1396122.jpeg',
            kind: 'photo',
            w: 1200,
            h: 800,
          },
        ],
        tags: ['luxury', 'garden', 'pool'],
        createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date().toISOString(),
      },
    ];

    // Sample leads
    this.leads = [
      {
        id: nanoid(),
        name: 'John Smith',
        email: 'john@example.com',
        phone: '+34 600 123 456',
        stage: 'qualified',
        budget: 400000,
        preferences: {
          city: 'Madrid',
          type: ['flat'],
          minRooms: 2,
          minArea: 80,
          maxPrice: 400000,
          mustHave: ['elevator', 'parking'],
        },
        source: 'website',
        note: 'Looking for investment property',
        createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date().toISOString(),
      },
      {
        id: nanoid(),
        name: 'Maria Garcia',
        email: 'maria@example.com',
        phone: '+34 600 789 012',
        stage: 'new',
        budget: 800000,
        preferences: {
          city: 'Madrid',
          type: ['house'],
          minRooms: 4,
          minArea: 200,
          maxPrice: 800000,
          mustHave: ['parking'],
        },
        source: 'referral',
        createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date().toISOString(),
      },
    ];

    // AI Templates
    this.aiTemplates = {
      friendly: `Create a warm and welcoming property description that highlights the home's comfort and livability. Use conversational tone and focus on lifestyle benefits.`,
      luxury: `Write an exclusive, sophisticated property description emphasizing premium features, location prestige, and exceptional quality. Use elevated language.`,
      investor: `Generate a property description focused on investment potential, rental yield, market analysis, and ROI considerations. Be data-driven and professional.`,
    };
  }

  // Generic CRUD methods
  findById<T extends { id: string }>(collection: T[], id: string): T | undefined {
    return collection.find(item => item.id === id);
  }

  create<T extends { id: string }>(collection: T[], item: Omit<T, 'id'> & { id?: string }): T {
    const newItem = { ...item, id: item.id || nanoid() } as T;
    collection.push(newItem);
    return newItem;
  }

  update<T extends { id: string; updatedAt?: string }>(
    collection: T[],
    id: string,
    updates: Partial<T>
  ): T | null {
    const index = collection.findIndex(item => item.id === id);
    if (index === -1) return null;
    
    const updated = {
      ...collection[index],
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    collection[index] = updated;
    return updated;
  }

  delete<T extends { id: string }>(collection: T[], id: string): boolean {
    const index = collection.findIndex(item => item.id === id);
    if (index === -1) return false;
    collection.splice(index, 1);
    return true;
  }
}

export const db = new MockDatabase();