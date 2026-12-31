import '../style/Loader.css'
const Table = (props) => {
    return (
        <div>
            <table className="table table-bordered table-striped">
                <thead>
                    <tr>
                        <th className="text-center bg-primary text-white">ID</th>
                        <th className="text-center bg-primary text-white">Product Name</th>
                        <th className="text-center bg-primary text-white">Product Price</th>
                        <th className="text-center bg-primary text-white">Category</th>
                        <th className="text-center bg-primary text-white">Availability</th>
                    </tr>
                </thead>
                <tbody>
                    {props.datas?.map((product, index) => {
                        return (
                            <tr key={index}>
                                <td className="text-center">{product.id}</td>
                                <td className="text-center">{product.name}</td>
                                <td className="text-center">{product.price}</td>
                                <td className="text-center">{product.category}</td>
                                <td className="text-center">{product.inStock ? 'Available' : 'Unavailable'}</td>
                            </tr>
                        )
                    }
                    )}
                </tbody>
            </table>
        </div>
    )
};
export default Table;