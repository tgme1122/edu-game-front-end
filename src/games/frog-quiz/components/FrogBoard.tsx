
type Props = {
 step: number
 sink: boolean
}

export default function FrogBoard({step,sink}:Props){

 const leaves = [0,1,2,3,4,5]

 return(

  <div className="frogBoard">

   {leaves.map(i=>{

    let className="leaf"

    if(i===step) className+=" active"

    if(sink && i===step) className+=" sink"

    return(

     <div key={i} className={className}>

       {i===step && (
        <div className="frog">
         🐸
        </div>
       )}

     </div>

    )

   })}

  </div>

 )
}