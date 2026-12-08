#pragma once

#include <algorithm>
#include <array>
#include <cmath>
#include <cstdint>
#include <numbers>

namespace voxel_realms::planet {

struct Vec3f {
  float x{0.0F};
  float y{0.0F};
  float z{0.0F};
};

struct Vec3d {
  double x{0.0};
  double y{0.0};
  double z{0.0};

  [[nodiscard]] constexpr Vec3d operator+(const Vec3d& o) const noexcept { return {x + o.x, y + o.y, z + o.z}; }
  [[nodiscard]] constexpr Vec3d operator-(const Vec3d& o) const noexcept { return {x - o.x, y - o.y, z - o.z}; }
  [[nodiscard]] constexpr Vec3d operator-() const noexcept { return {-x, -y, -z}; }
  [[nodiscard]] constexpr Vec3d operator*(double s) const noexcept { return {x * s, y * s, z * s}; }
  [[nodiscard]] constexpr Vec3d operator/(double s) const noexcept { return {x / s, y / s, z / s}; }

  [[nodiscard]] constexpr Vec3f to_f32() const noexcept {
    return {static_cast<float>(x), static_cast<float>(y), static_cast<float>(z)};
  }
};

[[nodiscard]] constexpr double dot(const Vec3d& a, const Vec3d& b) noexcept {
  return a.x * b.x + a.y * b.y + a.z * b.z;
}

[[nodiscard]] constexpr Vec3d cross(const Vec3d& a, const Vec3d& b) noexcept {
  return {
      a.y * b.z - a.z * b.y,
      a.z * b.x - a.x * b.z,
      a.x * b.y - a.y * b.x,
  };
}

[[nodiscard]] inline double length_sq(const Vec3d& v) noexcept { return dot(v, v); }
[[nodiscard]] inline double length(const Vec3d& v) noexcept { return std::sqrt(length_sq(v)); }

[[nodiscard]] inline Vec3d normalized(const Vec3d& v) noexcept {
  const double len = length(v);
  return (len > 1e-18) ? (v / len) : Vec3d{0.0, 1.0, 0.0};
}

struct PlanetConfig {
  /// 1,000,000 km diameter => 500,000 km radius (5e8 m).
  /// Set to 1'000'000'000.0 if you want a 1,000,000 km RADIUS.
  double radius_meters{500'000'000.0};
  double gravity_mps2{9.80665};
  double voxel_size_meters{1.0};
  uint32_t world_seed{42U};
};

struct CubeFaceBasis {
  uint8_t id{0};
  Vec3d normal;
  Vec3d axis_u;  // Guaranteed: cross(axis_u, axis_v) == normal (outward CCW)
  Vec3d axis_v;
};

inline constexpr std::array<CubeFaceBasis, 6> kCubeFaces = {{
    {0, { 1.0,  0.0,  0.0}, { 0.0, 0.0, -1.0}, {0.0, 1.0,  0.0}},  // +X
    {1, {-1.0,  0.0,  0.0}, { 0.0, 0.0,  1.0}, {0.0, 1.0,  0.0}},  // -X
    {2, { 0.0,  1.0,  0.0}, { 1.0, 0.0,  0.0}, {0.0, 0.0, -1.0}},  // +Y (North Pole)
    {3, { 0.0, -1.0,  0.0}, { 1.0, 0.0,  0.0}, {0.0, 0.0,  1.0}},  // -Y (South Pole)
    {4, { 0.0,  0.0,  1.0}, { 1.0, 0.0,  0.0}, {0.0, 1.0,  0.0}},  // +Z
    {5, { 0.0,  0.0, -1.0}, {-1.0, 0.0,  0.0}, {0.0, 1.0,  0.0}},  // -Z
}};

/// Low-distortion elliptical-cube projection: unit cube [-1, 1]^3 -> unit sphere.
[[nodiscard]] inline Vec3d cube_to_unit_sphere(double x, double y, double z) noexcept {
  const double x2 = x * x;
  const double y2 = y * y;
  const double z2 = z * z;
  return {
      x * std::sqrt(std::max(0.0, 1.0 - 0.5 * y2 - 0.5 * z2 + (y2 * z2) / 3.0)),
      y * std::sqrt(std::max(0.0, 1.0 - 0.5 * z2 - 0.5 * x2 + (z2 * x2) / 3.0)),
      z * std::sqrt(std::max(0.0, 1.0 - 0.5 * x2 - 0.5 * y2 + (x2 * y2) / 3.0)),
  };
}

[[nodiscard]] inline Vec3d face_uv_to_unit_sphere(uint8_t face_id, double u, double v) noexcept {
  const auto& f = kCubeFaces[face_id];
  const Vec3d c = f.normal + f.axis_u * u + f.axis_v * v;
  return cube_to_unit_sphere(c.x, c.y, c.z);
}

struct CubeFaceUV {
  uint8_t face_id{0};
  double u{0.0};  // [-1, 1]
  double v{0.0};  // [-1, 1]
};

/// Exact O(1) analytic inverse of cube_to_unit_sphere().
/// Gives machine-epsilon accuracy (~1e-16) for resolving local walkable voxel chunks.
[[nodiscard]] inline CubeFaceUV unit_sphere_to_cube_face(const Vec3d& unit_dir) noexcept {
  const double ax = std::abs(unit_dir.x);
  const double ay = std::abs(unit_dir.y);
  const double az = std::abs(unit_dir.z);

  uint8_t face_id = 0;
  if (ax >= ay && ax >= az) {
    face_id = (unit_dir.x >= 0.0) ? 0 : 1;
  } else if (ay >= ax && ay >= az) {
    face_id = (unit_dir.y >= 0.0) ? 2 : 3;
  } else {
    face_id = (unit_dir.z >= 0.0) ? 4 : 5;
  }

  const auto& f = kCubeFaces[face_id];
  const double a_coord = dot(unit_dir, f.axis_u);
  const double b_coord = dot(unit_dir, f.axis_v);
  const double A = a_coord * a_coord;
  const double B = b_coord * b_coord;

  // Solve U^2 - (3 + 2A - 2B) U + 6A = 0, V^2 = U^2 - 2(A - B)
  const double s = 3.0 + 2.0 * (A - B);
  const double disc = std::max(0.0, s * s - 24.0 * A);
  const double u2 = std::max(0.0, 0.5 * (s - std::sqrt(disc)));
  const double v2 = std::max(0.0, u2 - 2.0 * (A - B));

  const double u = std::clamp(std::copysign(std::sqrt(u2), a_coord), -1.0, 1.0);
  const double v = std::clamp(std::copysign(std::sqrt(v2), b_coord), -1.0, 1.0);
  return {face_id, u, v};
}

struct LatLon {
  double lat_deg{0.0};
  double lon_deg{0.0};
  double map_u{0.0};  // [0, 1] equirectangular World Map X
  double map_v{0.0};  // [0, 1] equirectangular World Map Y
};

[[nodiscard]] inline LatLon unit_sphere_to_lat_lon(const Vec3d& dir) noexcept {
  const double lat = std::asin(std::clamp(dir.y, -1.0, 1.0));
  const double lon = std::atan2(dir.z, dir.x);
  return {
      lat * (180.0 / std::numbers::pi),
      lon * (180.0 / std::numbers::pi),
      (lon + std::numbers::pi) / (2.0 * std::numbers::pi),
      0.5 - lat / std::numbers::pi,
  };
}

/// Relative-to-Eye (RTE) GPU offset: subtract in float64 on CPU, upload float32 to GPU.
[[nodiscard]] inline Vec3f to_rte_f32(const Vec3d& world_pos64, const Vec3d& camera_pos64) noexcept {
  return (world_pos64 - camera_pos64).to_f32();
}

}  // namespace voxel_realms::planet