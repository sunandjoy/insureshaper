import { Conversation } from '../types'

const STORAGE_KEY = 'insureshaper_conversations'

export function getConversations(): Conversation[] {
  if (typeof window === 'undefined') return []
  const data = localStorage.getItem(STORAGE_KEY)
  return data ? JSON.parse(data) : []
}

export function saveConversation(conversation: Conversation): void {
  if (typeof window === 'undefined') return
  const conversations = getConversations()
  const index = conversations.findIndex(c => c.id === conversation.id)
  
  if (index >= 0) {
    conversations[index] = conversation
  } else {
    conversations.push(conversation)
  }
  
  localStorage.setItem(STORAGE_KEY, JSON.stringify(conversations))
}

export function deleteConversation(id: string): void {
  if (typeof window === 'undefined') return
  const conversations = getConversations().filter(c => c.id !== id)
  localStorage.setItem(STORAGE_KEY, JSON.stringify(conversations))
}

export function getConversation(id: string): Conversation | null {
  if (typeof window === 'undefined') return null
  const conversations = getConversations()
  return conversations.find(c => c.id === id) || null
}
