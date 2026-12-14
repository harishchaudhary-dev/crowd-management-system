export interface EntryRecord {
  id: string;
  name: string;
  zone: string;
  gender: string;
  entryTime: number | null;
  exitTime: number | null;
  dwellMinutes: number | null;
}
export interface EntriesPage {
  records: EntryRecord[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}
