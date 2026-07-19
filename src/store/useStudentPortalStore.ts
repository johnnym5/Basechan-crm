import { create } from 'zustand';

export type DocumentStatus = 'pending' | 'reviewing' | 'verified' | 'rejected';

export interface DocumentItem {
  id: string;
  name: string;
  type: string;
  size: number;
  status: DocumentStatus;
  url?: string;
  uploadedAt: number;
}

export interface UploadItem {
  id: string;
  file: File;
  progress: number;
}

export interface CounsellingState {
  availableSlots: Array<{ date: string; times: string[] }>;
  selectedDate: string | null;
  selectedTime: string | null;
  bookingStatus: 'idle' | 'booking' | 'success';
}

export interface StudentPortalState {
  // Document Management State
  documents: DocumentItem[];
  uploadQueue: UploadItem[];
  
  queueUpload: (files: File[]) => void;
  updateUploadProgress: (id: string, progress: number) => void;
  finalizeUpload: (document: DocumentItem) => void;
  deleteDocument: (id: string) => void;

  // Counselling Booking State
  counselling: CounsellingState;
  selectDateTime: (date: string | null, time: string | null) => void;
  confirmBooking: (payload: { date: string; time: string; notes?: string }) => Promise<void>;
  resetBooking: () => void;
}

// Helper to mock dates dynamically for the next 14 days
const generateMockSlots = () => {
  const slots = [];
  const today = new Date();
  
  for (let i = 0; i < 14; i++) {
    const nextDate = new Date(today);
    nextDate.setDate(today.getDate() + i);
    // Format YYYY-MM-DD
    const dateStr = nextDate.toISOString().split('T')[0];
    
    // Skip weekends (optional, but realistic)
    const day = nextDate.getDay();
    if (day === 0 || day === 6) continue;
    
    // Randomize some available times
    const times = ["09:00 AM", "10:30 AM", "01:00 PM", "03:30 PM", "04:00 PM"];
    // Shuffle and pick a random subset to simulate availability
    const availableTimes = times.sort(() => 0.5 - Math.random()).slice(0, Math.floor(Math.random() * 4) + 1).sort();
    
    slots.push({
      date: dateStr,
      times: availableTimes,
    });
  }
  return slots;
};

export const useStudentPortalStore = create<StudentPortalState>((set, get) => ({
  documents: [
    {
      id: 'mock-1',
      name: 'Passport_Copy.pdf',
      type: 'application/pdf',
      size: 1024 * 1024 * 2.5,
      status: 'verified',
      uploadedAt: Date.now() - 86400000 * 2,
    },
    {
      id: 'mock-2',
      name: 'Academic_Transcript_v2.pdf',
      type: 'application/pdf',
      size: 1024 * 1024 * 4.1,
      status: 'reviewing',
      uploadedAt: Date.now() - 3600000 * 5,
    },
  ],
  uploadQueue: [],

  queueUpload: (files) => {
    const newUploads = files.map((file) => ({
      id: Math.random().toString(36).substring(7),
      file,
      progress: 0,
    }));
    
    set((state) => ({
      uploadQueue: [...state.uploadQueue, ...newUploads],
    }));

    // Kickoff simulated uploads
    newUploads.forEach((upload) => {
      let currentProgress = 0;
      const interval = setInterval(() => {
        currentProgress += Math.floor(Math.random() * 15) + 5; // increment 5-20%
        if (currentProgress >= 100) {
          currentProgress = 100;
          clearInterval(interval);
          
          // Remove from queue and add to documents
          get().finalizeUpload({
            id: upload.id,
            name: upload.file.name,
            type: upload.file.type,
            size: upload.file.size,
            status: 'pending',
            uploadedAt: Date.now(),
          });
        }
        
        get().updateUploadProgress(upload.id, currentProgress);
      }, 300);
    });
  },

  updateUploadProgress: (id, progress) => {
    set((state) => ({
      uploadQueue: state.uploadQueue.map((item) =>
        item.id === id ? { ...item, progress } : item
      ),
    }));
  },

  finalizeUpload: (document) => {
    set((state) => ({
      documents: [document, ...state.documents],
      uploadQueue: state.uploadQueue.filter((item) => item.id !== document.id),
    }));
  },

  deleteDocument: (id) => {
    set((state) => ({
      documents: state.documents.filter((doc) => doc.id !== id),
    }));
  },

  counselling: {
    availableSlots: generateMockSlots(),
    selectedDate: null,
    selectedTime: null,
    bookingStatus: 'idle',
  },

  selectDateTime: (date, time) => {
    set((state) => ({
      counselling: {
        ...state.counselling,
        selectedDate: date,
        selectedTime: time,
      },
    }));
  },

  confirmBooking: async (payload) => {
    set((state) => ({
      counselling: { ...state.counselling, bookingStatus: 'booking' },
    }));

    // Simulate network request
    await new Promise((resolve) => setTimeout(resolve, 2000));

    set((state) => ({
      counselling: { ...state.counselling, bookingStatus: 'success' },
    }));
  },

  resetBooking: () => {
    set((state) => ({
      counselling: {
        ...state.counselling,
        selectedDate: null,
        selectedTime: null,
        bookingStatus: 'idle',
      },
    }));
  },
}));
