import { updateUser } from "../components/ComponentTwo";
// import { actionTypes } from "../actionTypes";

//old
// export const onCountUpdate = ( data ) => (dispatch) => {
// try{
//     dispatch({
//         type: actionTypes.COMMON,
//         payload: data
//     });
// } catch(err) {
//     console.log("onCountUpdate => error =>", err);
// } finally {
//     console.log("onCountUpdate => final =>", 'process Complete');
// }

// }

export const onCountUpdate = (data) => (dispatch) => {
    try {
        dispatch(updateUser(data))

    } catch (err) {
        console.log("onCountUpdate => error =>", err);
    } finally {
        console.log("onCountUpdate => final =>", 'process Complete');
    }

}
