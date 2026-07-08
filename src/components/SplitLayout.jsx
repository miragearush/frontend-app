import PropTypes from 'prop-types'
import BeachPanel from './BeachPanel.jsx'

export default function SplitLayout({ children, page = 'default' }) {
  const isSignIn = page === 'signin'
  const isSignUp = page === 'signup'

  const outerClass = isSignIn
    ? 'box-border flex h-dvh items-center justify-center overflow-hidden bg-[#cde3ee] px-[clamp(10px,2.1vw,20px)] py-[clamp(24px,4.5vh,48px)] max-[900px]:p-3 max-[640px]:p-2'
    : 'box-border flex min-h-dvh items-center justify-center overflow-y-auto bg-[#cde3ee] p-[clamp(10px,2.1vw,20px)] max-[900px]:items-center max-[900px]:p-3 max-[640px]:p-2'

  let containerClass
  if (isSignIn) {
    containerClass = 'flex h-[680px] w-full max-w-[1140px] items-stretch gap-7 max-[1200px]:h-[650px] max-[1200px]:max-w-[1040px] max-[1200px]:gap-7 max-[1024px]:h-[620px] max-[1024px]:max-w-[980px] max-[1024px]:gap-6 max-[900px]:h-auto max-[900px]:flex-col max-[900px]:gap-0'
  } else if (isSignUp) {
    containerClass = 'flex h-[680px] w-full max-w-[1120px] items-stretch gap-7 max-[1200px]:h-[650px] max-[1200px]:max-w-[1020px] max-[1200px]:gap-7 max-[1024px]:h-[620px] max-[1024px]:max-w-[960px] max-[1024px]:gap-6 max-[900px]:h-auto max-[900px]:min-h-0 max-[900px]:flex-col max-[900px]:gap-0'
  } else {
    containerClass = 'flex w-full max-w-[1180px] items-stretch gap-7 max-[1200px]:max-w-[1080px] max-[1200px]:gap-7 max-[1024px]:max-w-[1020px] max-[1024px]:gap-6 max-[900px]:flex-col max-[900px]:gap-0'
  }

  let formHostClass
  if (isSignIn) {
    formHostClass = 'flex h-full min-w-0 basis-1/2 flex-col justify-center overflow-visible rounded-[20px] bg-white px-[clamp(20px,3.2vw,42px)] py-[clamp(14px,2.2vh,30px)] shadow-[0_8px_32px_rgba(15,23,42,0.12),0_2px_8px_rgba(15,23,42,0.06)] max-[900px]:h-auto max-[900px]:basis-auto max-[900px]:min-h-0 max-[900px]:overflow-visible max-[900px]:rounded-[16px] max-[900px]:bg-white max-[900px]:px-4 max-[900px]:py-3 max-[900px]:shadow-[0_8px_26px_rgba(15,23,42,0.1)] max-[640px]:px-3 max-[640px]:py-3'
  } else if (isSignUp) {
    formHostClass = 'flex h-full min-w-0 basis-1/2 flex-col justify-center overflow-visible rounded-[20px] bg-white px-[clamp(20px,3.1vw,40px)] py-[clamp(18px,2.8vh,36px)] shadow-[0_8px_32px_rgba(15,23,42,0.12),0_2px_8px_rgba(15,23,42,0.06)] max-[900px]:h-auto max-[900px]:basis-auto max-[900px]:min-h-0 max-[900px]:overflow-visible max-[900px]:rounded-[16px] max-[900px]:bg-white max-[900px]:px-4 max-[900px]:py-7 max-[900px]:shadow-[0_8px_26px_rgba(15,23,42,0.1)] max-[640px]:px-3 max-[640px]:py-6'
  } else {
    formHostClass = 'flex min-w-0 basis-1/2 flex-col justify-center overflow-visible rounded-[20px] bg-white px-[clamp(22px,3.4vw,46px)] py-[clamp(20px,3.6vh,44px)] shadow-[0_8px_32px_rgba(15,23,42,0.12),0_2px_8px_rgba(15,23,42,0.06)] max-[900px]:h-auto max-[900px]:basis-auto max-[900px]:min-h-0 max-[900px]:overflow-visible max-[900px]:rounded-[16px] max-[900px]:bg-white max-[900px]:px-4 max-[900px]:py-7 max-[900px]:shadow-[0_8px_26px_rgba(15,23,42,0.1)] max-[640px]:px-3 max-[640px]:py-6'
  }

  const contentClass = isSignUp
    ? 'mx-auto w-full max-w-[540px] animate-[form-enter_260ms_cubic-bezier(0.22,1,0.36,1)] max-[1200px]:max-w-[500px] max-[1024px]:max-w-[455px] max-[900px]:max-w-[485px] max-[640px]:max-w-[410px]'
    : 'mx-auto w-full max-w-[550px] animate-[form-enter_260ms_cubic-bezier(0.22,1,0.36,1)] max-[1200px]:max-w-[500px] max-[1024px]:max-w-[445px] max-[900px]:max-w-[480px] max-[640px]:max-w-[410px]'

  return (
    <div className={outerClass}>
      <div className={containerClass}>
        <div className={formHostClass}>
          <div className={contentClass}>
            {children}
          </div>
        </div>
        <BeachPanel />
      </div>
    </div>
  )
}

SplitLayout.propTypes = {
  children: PropTypes.node,
  page: PropTypes.string,
}
