export default function DeanDashboard({
  staffUser,
  dashboardData,
  freshmen = [],
  lang,
  onRunPlacementByScore,
  onRefresh,
}) {
  const isAm = lang === "am";
  const metrics = dashboardData?.metrics || {};

  return (
    <div className="container py-4">
      <div className="card border-0 shadow-sm rounded-4 mb-4 p-4 bg-white">
        <div className="d-flex justify-content-between align-items-center flex-wrap gap-2">
          <div>
            <span className="badge bg-success mb-1">DEAN</span>
            <h3 className="fw-bold mb-0">{isAm ? "የዲን (Dean) ዳሽቦርድ" : "Dean Dashboard"}</h3>
            <small className="text-muted">
              {staffUser?.full_name} ({staffUser?.staff_code}) • {staffUser?.department}
            </small>
          </div>
          <div className="d-flex gap-2">
            <button
              type="button"
              className="btn btn-success btn-sm rounded-pill"
              onClick={onRunPlacementByScore}
            >
              {isAm ? "በውጤት Placement አካሂድ" : "Run Placement by Score"}
            </button>
            <button
              type="button"
              className="btn btn-outline-dark btn-sm rounded-pill"
              onClick={onRefresh}
            >
              {isAm ? "አድስ" : "Refresh"}
            </button>
          </div>
        </div>

        <div className="row g-3 mt-2">
          <div className="col-md-4">
            <div className="p-3 rounded-3 bg-light border">
              <div className="small text-muted">Total Students</div>
              <div className="fs-4 fw-bold">{metrics.total_students ?? 0}</div>
            </div>
          </div>
          <div className="col-md-4">
            <div className="p-3 rounded-3 bg-light border">
              <div className="small text-muted">Total Courses</div>
              <div className="fs-4 fw-bold">{metrics.total_courses ?? 0}</div>
            </div>
          </div>
          <div className="col-md-4">
            <div className="p-3 rounded-3 bg-light border">
              <div className="small text-muted">Freshmen Count</div>
              <div className="fs-4 fw-bold">{freshmen.length}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}