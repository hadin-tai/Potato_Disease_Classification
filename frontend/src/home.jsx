import { useState, useEffect } from "react";
import axios from "axios";
import { useDropzone } from "react-dropzone";
import bgImage from "./assets/bg.png";

export const ImageUpload = () => {
    const [selectedFile, setSelectedFile] = useState();
    const [preview, setPreview] = useState();
    const [data, setData] = useState();
    const [image, setImage] = useState(false);
    const [isLoading, setIsloading] = useState(false);
    let confidence = 0;

    const sendFile = async () => {
        if (image && selectedFile) {
            let formData = new FormData();
            formData.append("file", selectedFile);
            try {
                console.log("out");
                let res = await axios({
                    method: "post",
                    url: import.meta.env.VITE_API_URL,
                    data: formData,
                });
                if (res.status === 200) {
                    console.log("in");
                    setData(res.data);
                }
            } catch (error) {
                console.error("Error uploading file:", error);
            }
            setIsloading(false);
        }
    };

    const clearData = () => {
        setData(null);
        setImage(false);
        setSelectedFile(null);
        setPreview(null);
    };

    useEffect(() => {
        if (!selectedFile) {
            setPreview(undefined);
            return;
        }
        const objectUrl = URL.createObjectURL(selectedFile);
        setPreview(objectUrl);
        // Free memory when ever this component is unmounted
        return () => URL.revokeObjectURL(objectUrl);
    }, [selectedFile]);

    useEffect(() => {
        if (!preview) {
            return;
        }
        setIsloading(true);
        sendFile();
    }, [preview]);

    const onDrop = (acceptedFiles) => {
        if (!acceptedFiles || acceptedFiles.length === 0) {
            setSelectedFile(undefined);
            setImage(false);
            setData(undefined);
            return;
        }
        setSelectedFile(acceptedFiles[0]);
        setData(undefined);
        setImage(true);
    };

    const { getRootProps, getInputProps } = useDropzone({
        onDrop,
        accept: {
            'image/*': []
        }
    });

    if (data) {
        confidence = (parseFloat(data.confidence) * 100).toFixed(2);
    }

    return (
        <>
            <div
                className="w-full mt-2 bg-no-repeat bg-center bg-cover"
                style={{ backgroundImage: `url(${bgImage})`, height: "93vh" }}
            >
                <div className="flex justify-center items-center h-full p-4">
                    <div className="w-full max-w-md">
                        <div className={`mx-auto max-w-[400px] h-[500px] bg-transparent rounded-[15px] shadow-[0px_9px_70px_0px_rgba(0,0,0,0.3)] flex flex-col overflow-hidden ${!image ? 'justify-center' : ''}`}>

                            {image && (
                                <div className="h-[400px] relative">
                                    <img
                                        src={preview}
                                        alt="Preview"
                                        className="w-full h-full object-cover"
                                    />
                                </div>
                            )}

                            {!image && (
                                <div className="p-4 h-full flex flex-col justify-center">
                                    <div
                                        {...getRootProps()}
                                        className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center cursor-pointer hover:bg-white/10 transition-colors h-full flex flex-col justify-center items-center"
                                    >
                                        <input {...getInputProps()} />
                                        <p className="text-white text-lg font-medium">
                                            Drag and drop an image of a potato plant leaf to process
                                        </p>
                                    </div>
                                </div>
                            )}

                            {data && (
                                <div className="bg-white flex flex-col justify-center items-center p-4 flex-grow">
                                    <table className="w-full bg-transparent">
                                        <thead>
                                            <tr>
                                                <th className="text-[14px] font-bold text-[#000000a6] px-4 py-1 text-left">Label:</th>
                                                <th className="text-[14px] font-bold text-[#000000a6] px-4 py-1 text-right">Confidence:</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            <tr>
                                                <td className="text-[22px] font-bold text-[#000000a6] px-4 py-1 text-left">{data.class}</td>
                                                <td className="text-[22px] font-bold text-[#000000a6] px-4 py-1 text-right">{confidence}%</td>
                                            </tr>
                                        </tbody>
                                    </table>
                                </div>
                            )}

                            {isLoading && (
                                <div className="bg-white flex flex-col justify-center items-center p-4 flex-grow">
                                    <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#be6a77] mb-2"></div>
                                    <h6 className="text-xl font-medium truncate">Processing</h6>
                                </div>
                            )}
                        </div>

                        {data && (
                            <div className="mt-4 max-w-[416px] w-full mx-auto">
                                <button
                                    onClick={clearData}
                                    className="w-full rounded-[15px] p-[15px_22px] text-[#000000a6] text-[20px] font-black bg-white hover:bg-[#ffffff7a] transition-colors flex justify-center items-center gap-2"
                                >
                                    Clear
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </>
    );
};
