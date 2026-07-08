import beach from '../assets/main-image-registration.png'
import BrandHeader from './BrandHeader.jsx'

export default function BeachPanel() {
  return (
    <div className="relative h-full min-w-0 basis-1/2 overflow-hidden rounded-[20px] bg-slate-900 shadow-[0_8px_32px_rgba(15,23,42,0.12),0_2px_8px_rgba(15,23,42,0.06)] max-[768px]:hidden" aria-hidden="true">
      <img className="absolute inset-0 h-full w-full object-cover object-[center_65%]" src={beach} alt="" />
      <div className="absolute inset-0 z-[1] bg-[linear-gradient(180deg,rgba(0,0,0,0.18)_0%,transparent_35%)]" />
      <BrandHeader />
      <h2 className="absolute bottom-10 left-10 z-[2] m-0 w-[431px] text-left text-[56px] font-extrabold leading-[1] text-[#0B3857]" style={{ fontFamily: 'Nunito', fontWeight: 800, letterSpacing: 0, verticalAlign: 'middle' }}>
        Let&rsquo;s plan<br />your next trip!
      </h2>
    </div>
  )
}
