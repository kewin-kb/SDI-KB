
import React from "react";

function ModalCentrado({ esAbierto, esCerrado, titulo, children }) {

    if (!esAbierto) return null;

    return (
        <div className="
            fixed inset-0 z-50
            bg-black/50
            flex justify-center items-center
            p-3
        ">

            <div className="
                bg-white
                w-full
                max-w-5xl
                h-[90vh]
                max-h-[90vh]
                min-h-0
                p-3
                rounded-2xl
                shadow-2xl
                flex flex-col
                overflow-hidden
            ">

                {/* ENCABEZADO */}
                <div className="
                    w-full
                    flex justify-between items-center
                    shrink-0
                    border-b
                    pb-2
                    mb-2
                ">

                    <h3 className="
                        w-full
                        text-center
                        font-bold
                        text-2xl
                    ">
                        {titulo}
                    </h3>

                    <button
                        type="button"
                        onClick={esCerrado}
                        className="
                           bg-red-500
                            text-white
                            text-2xl
                            rounded-full
                            w-10 h-10
                            flex items-center justify-center
                            hover:bg-red-600
                            shrink-0
                            cursor-pointer
                            
                        "
                    >
                        X
                    </button>

                </div>

                {/* CONTENIDO CON SCROLL */}
                <div className="
                    flex-1
                    min-h-0
                    overflow-y-auto
                    overflow-x-auto
                    w-full
                ">

                    {children}

                </div>

            </div>

        </div>
    );
}

export default ModalCentrado;
