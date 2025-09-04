import React from 'react'

const AnimationPage = () => {
  return (
    <div className='bg-gradient-to-l from-[rgb(15,23,42)] to-[rgb(71,85,105)] text-shadow-blue-300 min-h-screen'>
      <div className='flex flex-row items-center justify-between pt-40'>
          <div className='flex flex-col gap-20  pl-28 '>
              <h1 className='text-white font-extrabold text-4xl'>1. Femto Laser Cataract Surgery
                 <h2 className='text-xl mt-5 flex gap-3 hover:scale-110 ease-in duration-300 hover:cursor-pointer hover:text-blue-400'>Read More <img src="/images/arrow-right-thin2.svg" alt="right" className='invert-100 ' width={30} /></h2>
              </h1>
              <h1 className='text-white font-extrabold text-4xl'>2. LASIK Surgery  <h2 className='text-xl mt-5 flex gap-3 hover:scale-110 ease-in duration-300 hover:cursor-pointer hover:text-blue-400'>Read More <img src="/images/arrow-right-thin2.svg" alt="right" className='invert-100 ' width={30} /></h2></h1>
              <h1 className='text-white font-extrabold text-4xl'>3. Diabetic Retinopathy
                 <h2 className='text-xl mt-5 flex gap-3 hover:scale-110 ease-in duration-300 hover:cursor-pointer hover:text-blue-400'>Read More <img src="/images/arrow-right-thin2.svg" alt="right" className='invert-100 ' width={30} /></h2>
              </h1>
          </div>
          <div className='flex items-center '>
              <img src="/images/focused-eye2.png" 
              className='hover:scale-125 ease-in duration-300' 
              width={600} alt="eye
              _image" />
          </div>
          <div className='flex flex-col gap-20 pr-28'>
              <h1 className='text-white font-extrabold text-4xl'>4. Glaucoma Surgery
                 <h2 className='text-xl mt-5 flex gap-3 hover:scale-110 ease-in duration-300 hover:cursor-pointer hover:text-blue-400'>Read More <img src="/images/arrow-right-thin2.svg" alt="right" className='invert-100 ' width={30} /></h2>
              </h1>
              <h1 className='text-white font-extrabold text-4xl'>5. Cornea Surgery
                 <h2 className='text-xl mt-5 flex gap-3 hover:scale-110 ease-in duration-300 hover:cursor-pointer hover:text-blue-400'>Read More <img src="/images/arrow-right-thin2.svg" alt="right" className='invert-100 ' width={30} /></h2>
              </h1>
              <h1 className='text-white font-extrabold text-4xl'>6. Pediatric Ophthalmology
                 <h2 className='text-xl mt-5 flex gap-3 hover:scale-110 ease-in duration-300 hover:cursor-pointer hover:text-blue-400'>Read More <img src="/images/arrow-right-thin2.svg" alt="right" className='invert-100 ' width={30} /></h2>
              </h1>
          </div>
      </div>
    </div>
  )
}

export default AnimationPage