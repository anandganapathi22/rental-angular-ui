export type ModelProvider = 'ollama' | 'openai';

export interface AiCustomerQueryRequest {
  locationId: string;
  question: string;
  modelProvider: ModelProvider;
}

export interface AiCustomerQueryResponse {
  locationId: string;
  question: string;
  modelProvider: string;
  answer: string;
  recordsUsed: number;
  logEventsUsed: number;
}
