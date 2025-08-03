import Link from "next/link";

const Addtoken = () => {
  return (
    <>
   <Link href="/add-token">
     <button className="text-xl border-2 py-2 px-5 rounded-xl bg-gradient-to-br from-red-400/20 to-red-200/20 border-red-400 text-red-400 shadow-lg shadow-red-500/20 hover:from-red-400/30 hover:to-red-200/30 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed">
        Add Token
    </button>
    </Link>
    </>
  )
}

export default Addtoken;