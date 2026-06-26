export type QualisEstrato =
  | 'A1'
  | 'A2'
  | 'A3'
  | 'A4'
  | 'B1'
  | 'B2'
  | 'B3'
  | 'B4'
  | 'C';

export interface Magazine {
  id: number;
  name: string;
  knowledgeArea: string;
  qualis: QualisEstrato;
  hasFee: boolean;
  officialLink: string;
}