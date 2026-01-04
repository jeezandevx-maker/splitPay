import { useState } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from '/vite.svg'
import Home from './Pages/Home.jsx'
import './App.css'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import SingleCheckout from './Pages/SingleCheckout.jsx'
import MultipleCheckout from './Pages/MultipleCheckout.jsx'
import SplitNew from './Pages/SplitNew.jsx'
import SplitView from './Pages/SplitView.jsx'
import DummyCode from './Pages/DummyCode.jsx'
import PayLanding from './Pages/PayLanding.jsx'
import PayOTP from './Pages/PayOTP.jsx'
import PayCard from './Pages/PayCard.jsx'
import PaySuccess from './Pages/PaySuccess.jsx'

function App() {
  const [count, setCount] = useState(0)

  return (
    <BrowserRouter>
      <Routes>
        <Route path='/' element={<Home />} />
        <Route path='/SingleCheckout' element={<SingleCheckout />} />
        <Route path='/MultipleCheckout' element={<MultipleCheckout />} />
        <Route path='/SplitNew' element={<SplitNew />} />
        <Route path='/SplitView' element={<SplitView />} />
        <Route path='/DummyCode' element={<DummyCode />} />
        <Route path='/PayLanding' element={<PayLanding/>} />
        <Route path='PayOTP' element={<PayOTP />} />
        <Route path='PayCard' element={<PayCard />} />
        <Route path='PaySuccess' element={<PaySuccess />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
