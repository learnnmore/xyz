import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import path from 'path'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(),tailwindcss(),],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      '@layout':path.resolve(__dirname,'./src/pages/layout'),
      '@ui':path.resolve(__dirname,'./src/components/ui'),
      '@redux':path.resolve(__dirname,'./src/redux'),
      '@adminpart':path.resolve(__dirname,'./src/pages/profile/superadmin/adminpart'),
      '@payment':path.resolve(__dirname,'./src/pages/profile/superadmin/payment'),
      '@report':path.resolve(__dirname,'./src/pages/profile/superadmin/report'),

      '@subscription':path.resolve(__dirname,'./src/pages/profile/superadmin/subscription'),    
      '@support':path.resolve(__dirname,'./src/pages/profile/superadmin/support'),     
         
      '@billAndSubscription':path.resolve(__dirname,'./src/pages/profile/superadmin/billAndSubscription'),    
      '@billHistory':path.resolve(__dirname,'./src/pages/profile/superadmin/billHistory'),  
       '@userManagement':path.resolve(__dirname,'./src/pages/profile/superadmin/userManagement'), 
      '@plan':path.resolve(__dirname,'./src/pages/profile/superadmin/plan'), 
        
    },
  },
})
