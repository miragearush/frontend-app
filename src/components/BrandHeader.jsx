import logoIcon from '../assets/Vector.png'

export default function BrandHeader() {
  return (
    <div className="absolute left-[clamp(16px,3vw,24px)] top-[clamp(16px,3vh,24px)] z-[2] inline-flex items-center gap-2" aria-label="Travel Agency">
      <img className="h-[22px] w-[22px] object-contain" src={logoIcon} alt="" aria-hidden="true" />
      <span className="text-[15px] font-bold text-white">Travel Agency</span>
    </div>
  )
}
