import Link from "next/link";

const Footer = () => {
  return (
    <div className="min-h-screen max-w-screen ">
      <div className="flex justify-between">
        <img
          className="left-36 ml-44  p-4 w-1/3 max-h-1/3 rounded-4xl"
          src="/images/problem-of-retinopathy.jpeg"
          alt="view of eye"
        />
        <div className="flex flex-col justify-center items-center w-1/2 gap-12 ">
          <p className="text-3xl text-shadow-indigo-50 leading-10 flex gap-4">
            The World Health Organisation defines diabetic retinopathy as the
            leading cause of blindness in the working age population in most
            countries. However, early diagnosis and timely treatment of diabetic
            retinopathy can prevent sight impairment and blindness.
            Interventions that are both cost-saving and feasible include
            screening and treatment for retinopathy.
          </p>
          <p className="text-3xl text-shadow-indigo-50 italic flex gap-4 leading-10 flex-row-reverse">
            ‘After 15 years of diabetes,
            <br />
            approximately 2% of people become blind,
            <br />
            and about 10% develop severe visual impairment.’
            <br />– World Health Organisation
          </p>
        </div>
      </div>
      <div className="flex justify-center items-center w-full">
        <Link href="/Predict"> 
        <button className="relative inline-flex h-20 overflow-hidden rounded-full p-[1px] focus:outline-none focus:ring-2 focus:ring-slate-400 focus:ring-offset-2 focus:ring-offset-slate-50">
          <span className="absolute inset-[-1000%] animate-[spin_2s_linear_infinite] bg-[conic-gradient(from_90deg_at_50%_50%,#E2CBFF_0%,#393BB2_50%,#E2CBFF_100%)]" />
          <span className="inline-flex h-full w-full cursor-pointer items-center justify-center rounded-full bg-slate-950 px-8 py-7 text-sm font-medium text-white backdrop-blur-3xl ">
            <p className="font-extrabold text-2xl">TRY NOW</p> 
          </span>
        </button>
        </Link>
      </div>
    </div>
  );
};

export default Footer;
