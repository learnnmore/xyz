import React from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import { Navigation, Pagination, Autoplay } from 'swiper/modules';
import './../../index.css'

export default function ProductDemoCarousel() {
  return (
    <div className="max-w-6xl   rounded-lg mx-auto py-16 px-2">
      <h2 className="text-3xl font-bold text-center mb-8">See BGTPeople in Action</h2>

      <Swiper
        modules={[Navigation, Pagination, Autoplay]}
        spaceBetween={30}
        slidesPerView={1}
        navigation
        pagination={{ clickable: true }}
        autoplay={{ delay: 3000 }}
        loop
        className='w-full'
      
      >
        {/* Slide 1 - Company Profile */}
        <SwiperSlide>
          <img
           
            src="/ss/ss1.png" 
            alt="Company Profile" 
            className="rounded-2xl shadow-sm  shadow-gray-700 "
          />
          <h1 className="text-center mb-8  text-lg font-medium">Manage Company Details with Ease</h1>
        </SwiperSlide>

        {/* Slide 2 - Employee List */}
        <SwiperSlide>
          <img
           
            src="/ss/ss2.png" 
            alt="Employee List" 
            className="rounded-2xl shadow-sm  shadow-gray-700"
          />
          <p className="text-center  text-lg font-medium">Quickly Access Employee Records</p>
        </SwiperSlide>

        {/* Slide 3 - Payroll Summary */}
        <SwiperSlide>
          <img
           
            src="/ss/ss3.png" 
            alt="Payroll Summary" 
            className="rounded-2xl shadow-sm  shadow-gray-700"
          />
          <p className="text-center  text-lg font-medium">Track Payroll Status in Real-Time</p>
        </SwiperSlide>

        {/* Slide 4 - Feed / Posts */}
        <SwiperSlide>
          <img
           
            src="/ss/ss3.png" 
            alt="Feed and Posts" 
            className="rounded-2xl shadow-sm  shadow-gray-700"
          />
          <p className="text-center  text-lg font-medium">Keep Everyone Informed with Updates</p>
        </SwiperSlide>

      </Swiper>
    </div>
  );
}
