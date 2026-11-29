import{ toast} from "react-hot-toast";

export let notifySuccess = (msg)=>{
    toast.success(`${msg}`);
}

export let notifyError = (msg)=>{
    toast.error(msg);
}


  
//   const notifyInfo = () => {
//     toast('This is an informational message.', {
//       icon: 'ℹ️', // Optional: Customize the icon for info
//     });
//   };
