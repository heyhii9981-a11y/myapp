// small in-memory store for demo purposes
let store = null

export function getStore(){
  if(!store){
    store = { sessions: [], proposals: [] }
  }
  return store
}
