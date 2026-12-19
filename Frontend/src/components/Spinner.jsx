const Spinner = ({ size = "medium", label = "Loading" }) => {
    return (
        <div className={`spinner spinner--${size}`} role="status" aria-label={label}>
            <span className="spinner__ring" />
        </div>
    )
}

export default Spinner
