import { useSelector } from "react-redux";

export const FirstChild = () => {
    const count = useSelector((state) => state?.count?.initialCount);
    return (
        <div>
            First Child
            <div className="">{count}</div>
        </div>
    )
}