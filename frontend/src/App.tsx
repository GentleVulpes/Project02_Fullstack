import './App.css'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import PageLogin from './components/pages/PageLogin'
import PageSearch from './components/pages/PageSearch'
import PageUpdate from './components/pages/PageUpdate'
import PageDelete from './components/pages/PageDelete'
import { GlobalProvider } from './contexts/GlobalProvider'

function App() {

  return (
    <GlobalProvider>
      <BrowserRouter>
        <Routes>
          <Route path='/' element={<PageLogin />} />
          <Route path ='/search' element= {<PageSearch/>} />
          <Route path = '/update' element= {<PageUpdate/>} />
          <Route path = '/delete' element= {<PageDelete/>} />
        </Routes>
      </BrowserRouter>
    </GlobalProvider>
  )
}

export default App;
